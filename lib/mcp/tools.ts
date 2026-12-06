import { z } from "zod"
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { FieldValue } from "firebase-admin/firestore"
import { adminDb } from "@/lib/firebase-admin"
import { syncWorkspaceAccounts } from "@/lib/account-sync"
import { getAllArticles, getArticleBySlug } from "@/lib/blog"
import { registerArticleTools } from "@/lib/mcp/article-tools"

/**
 * Chiyu Social MCP tools.
 * Rules this file follows:
 * - Every tool is scoped to the key owner's workspaces. Nothing else is reachable.
 * - Access tokens and refresh tokens never leave the server.
 * - Nothing here publishes right away. Posts go out through the normal scheduler.
 */

const PLATFORMS = ["instagram", "tiktok", "threads", "facebook", "linkedin", "pinterest", "bluesky"] as const
const NEEDS_MEDIA = ["instagram", "tiktok", "pinterest"]
const MIN_LEAD_MS = 2 * 60 * 1000
const MAX_LEAD_MS = 365 * 24 * 60 * 60 * 1000

type Extra = { authInfo?: { clientId?: string; scopes?: string[] } }

const json = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] })
const fail = (message: string) => ({ isError: true, content: [{ type: "text" as const, text: message }] })

function who(extra: Extra) {
  const uid = extra.authInfo?.clientId
  if (!uid) throw new Error("Not signed in")
  return { uid, canWrite: !!extra.authInfo?.scopes?.includes("write") }
}

function needWrite(canWrite: boolean) {
  return canWrite ? null : fail("This key is read-only. Create a key with write access in Chiyu Settings to do this.")
}

const toIso = (value: any): string | null => {
  if (!value) return null
  if (typeof value === "string") return value
  if (typeof value?.toDate === "function") return value.toDate().toISOString()
  return null
}

/** Picks the workspace to use: the one asked for, else the user's active one, else their first. Members only. */
async function resolveWorkspace(uid: string, workspaceId?: string) {
  if (workspaceId) {
    const snap = await adminDb.collection("workspaces").doc(workspaceId).get()
    const data = snap.data()
    if (!snap.exists || !data?.memberIds?.includes(uid)) throw new Error("Workspace not found")
    return { id: snap.id, ...data } as any
  }

  const activeId = (await adminDb.collection("users").doc(uid).get()).data()?.activeWorkspaceId
  if (activeId) {
    const snap = await adminDb.collection("workspaces").doc(activeId).get()
    if (snap.exists && snap.data()?.memberIds?.includes(uid)) return { id: snap.id, ...snap.data() } as any
  }

  const list = await adminDb.collection("workspaces").where("memberIds", "array-contains", uid).limit(1).get()
  if (list.empty) throw new Error("No workspace found. Open Chiyu once to create one.")
  return { id: list.docs[0].id, ...list.docs[0].data() } as any
}

const publicPost = (id: string, p: any) => ({
  id,
  title: p.title,
  caption: p.content ?? p.description ?? "",
  platforms: p.platforms || (p.platform ? [p.platform] : []),
  contentType: p.contentType,
  status: p.status,
  scheduledFor: toIso(p.scheduledFor),
  publishedAt: toIso(p.publishedAt),
  mediaUrls: p.mediaUrls || (p.mediaUrl ? [p.mediaUrl] : []),
  error: p.error || null,
  analytics: p.analytics || null,
})

const publicAccount = (platform: string, a: any) => ({
  platform,
  username: a.username || a.name || null,
  connected: Boolean(a.connected ?? a.accessToken ?? a.access_token),
  syncStatus: a.syncStatus || null,
  followers: Number(a.followers ?? 0) || 0,
  posts: Number(a.posts ?? 0) || 0,
  engagement: a.engagement ?? null,
  impressions: a.impressions ?? null,
  views: a.views ?? null,
  likes: a.likes ?? null,
  connectedAt: a.connectedAt || null,
  updatedAt: a.updatedAt || null,
  lastSyncAttemptAt: a.lastSyncAttemptAt || null,
})

async function loadOwnPost(uid: string, postId: string) {
  const ref = adminDb.collection("posts").doc(postId)
  const snap = await ref.get()
  const data = snap.data()
  if (!snap.exists || !data) return null
  let allowed = data.userId === uid
  if (!allowed && data.workspaceId) {
    const ws = (await adminDb.collection("workspaces").doc(data.workspaceId).get()).data()
    allowed = !!ws?.memberIds?.includes(uid)
  }
  return allowed ? { ref, data } : null
}

function checkSchedule(iso: string) {
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return "scheduledFor must be an ISO date with a time zone, like 2026-12-10T09:00:00+08:00."
  if (t < Date.now() + MIN_LEAD_MS) return "scheduledFor must be at least 2 minutes in the future. Past dates would publish right away, so they are blocked."
  if (t > Date.now() + MAX_LEAD_MS) return "scheduledFor is more than a year away."
  return null
}

function checkMedia(platforms: string[], mediaUrls: string[]) {
  if (mediaUrls.some((u) => !/^https:\/\//i.test(u))) return "mediaUrls must be https links."
  const missing = platforms.filter((p) => NEEDS_MEDIA.includes(p))
  if (!mediaUrls.length && missing.length) return `${missing.join(", ")} need an image or video link in mediaUrls.`
  return null
}

export function registerChiyuTools(server: McpServer) {
  registerArticleTools(server)
  const workspaceId = z.string().optional().describe("Workspace ID. Leave out to use the active workspace.")
  const readOnly = { readOnlyHint: true, openWorldHint: false }

  server.registerTool(
    "list_workspaces",
    { title: "List workspaces", description: "Lists the workspaces this key can use.", inputSchema: {}, annotations: readOnly },
    async (_args, extra) => {
      const { uid } = who(extra as Extra)
      const snap = await adminDb.collection("workspaces").where("memberIds", "array-contains", uid).get()
      return json(snap.docs.map((d) => ({ id: d.id, name: d.data().name, isOwner: d.data().ownerId === uid })))
    }
  )

  server.registerTool(
    "list_posts",
    {
      title: "List posts",
      description: "Lists posts in a workspace, soonest first. Filter by status, platform or date range.",
      inputSchema: {
        workspaceId,
        status: z.enum(["scheduled", "publishing", "published", "partial", "failed"]).optional(),
        platform: z.enum(PLATFORMS).optional(),
        from: z.string().optional().describe("ISO date. Only posts scheduled on or after this."),
        to: z.string().optional().describe("ISO date. Only posts scheduled on or before this."),
        limit: z.number().int().min(1).max(50).default(25),
      },
      annotations: readOnly,
    },
    async (args, extra) => {
      try {
        const { uid } = who(extra as Extra)
        const ws = await resolveWorkspace(uid, args.workspaceId)
        const snap = await adminDb.collection("posts").where("workspaceId", "==", ws.id).get()
        const from = args.from ? new Date(args.from).getTime() : null
        const to = args.to ? new Date(args.to).getTime() : null

        const posts = snap.docs
          .map((d) => publicPost(d.id, d.data()))
          .filter((p) => !args.status || p.status === args.status)
          .filter((p) => !args.platform || p.platforms.includes(args.platform))
          .filter((p) => {
            const t = p.scheduledFor ? new Date(p.scheduledFor).getTime() : 0
            return (from === null || t >= from) && (to === null || t <= to)
          })
          .sort((a, b) => (a.scheduledFor || "").localeCompare(b.scheduledFor || ""))

        return json({ workspaceId: ws.id, total: posts.length, posts: posts.slice(0, args.limit) })
      } catch (e: any) {
        return fail(e.message)
      }
    }
  )

  server.registerTool(
    "get_post",
    {
      title: "Get post",
      description: "Gets one post by ID, including its status, error and analytics.",
      inputSchema: { postId: z.string() },
      annotations: readOnly,
    },
    async ({ postId }, extra) => {
      const { uid } = who(extra as Extra)
      const post = await loadOwnPost(uid, postId)
      return post ? json(publicPost(postId, post.data)) : fail("Post not found")
    }
  )

  server.registerTool(
    "create_post",
    {
      title: "Schedule a post",
      description:
        "Schedules a post. It goes out at scheduledFor through the normal Chiyu scheduler. Platforms must already be connected. Instagram, TikTok and Pinterest need an https media link. YouTube is not supported here yet.",
      inputSchema: {
        workspaceId,
        caption: z.string().min(1).max(5000).describe("The post text."),
        platforms: z.array(z.enum(PLATFORMS)).min(1),
        scheduledFor: z.string().describe("ISO date and time with time zone, at least 2 minutes from now."),
        mediaUrls: z.array(z.string()).max(10).default([]).describe("Public https links to images or a video."),
        contentType: z.enum(["text", "image", "video"]).optional(),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (args, extra) => {
      try {
        const { uid, canWrite } = who(extra as Extra)
        const denied = needWrite(canWrite)
        if (denied) return denied

        const timeError = checkSchedule(args.scheduledFor)
        if (timeError) return fail(timeError)
        const mediaError = checkMedia(args.platforms, args.mediaUrls)
        if (mediaError) return fail(mediaError)

        const ws = await resolveWorkspace(uid, args.workspaceId)
        const notConnected = args.platforms.filter((p) => {
          const a = ws.accounts?.[p]
          return !(a && (a.connected ?? a.accessToken))
        })
        if (notConnected.length) return fail(`Not connected in this workspace: ${notConnected.join(", ")}. Connect them in Chiyu first.`)

        const now = new Date().toISOString()
        const contentType = args.contentType || (args.mediaUrls.length ? "image" : "text")
        const ref = await adminDb.collection("posts").add({
          title: args.caption.substring(0, 50),
          description: args.caption.substring(0, 100),
          content: args.caption,
          platforms: args.platforms,
          platform: args.platforms.length === 1 ? args.platforms[0] : "multiple",
          contentType,
          mediaUrl: args.mediaUrls[0] || null,
          mediaUrls: args.mediaUrls,
          thumbnailUrl: null,
          scheduledFor: new Date(args.scheduledFor).toISOString(),
          status: "scheduled",
          userId: uid,
          workspaceId: ws.id,
          source: "mcp",
          createdAt: now,
          updatedAt: now,
        })
        return json({ success: true, postId: ref.id, workspaceId: ws.id, scheduledFor: new Date(args.scheduledFor).toISOString() })
      } catch (e: any) {
        return fail(e.message)
      }
    }
  )

  server.registerTool(
    "update_post",
    {
      title: "Edit a scheduled post",
      description: "Changes the caption, time, platforms or media of a post that is still scheduled. Published and publishing posts cannot be edited.",
      inputSchema: {
        postId: z.string(),
        caption: z.string().min(1).max(5000).optional(),
        scheduledFor: z.string().optional(),
        platforms: z.array(z.enum(PLATFORMS)).min(1).optional(),
        mediaUrls: z.array(z.string()).max(10).optional(),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (args, extra) => {
      try {
        const { uid, canWrite } = who(extra as Extra)
        const denied = needWrite(canWrite)
        if (denied) return denied

        const post = await loadOwnPost(uid, args.postId)
        if (!post) return fail("Post not found")
        if (post.data.status !== "scheduled") return fail(`Only scheduled posts can be edited. This one is ${post.data.status}.`)

        const update: Record<string, unknown> = { updatedAt: new Date().toISOString() }
        const platforms = args.platforms || post.data.platforms || [post.data.platform]
        const mediaUrls = args.mediaUrls ?? post.data.mediaUrls ?? []

        if (args.scheduledFor) {
          const err = checkSchedule(args.scheduledFor)
          if (err) return fail(err)
          update.scheduledFor = new Date(args.scheduledFor).toISOString()
        }
        if (args.platforms || args.mediaUrls) {
          const err = checkMedia(platforms, mediaUrls)
          if (err) return fail(err)
        }
        if (args.platforms) {
          const ws = await resolveWorkspace(uid, post.data.workspaceId)
          const notConnected = args.platforms.filter((p) => !(ws.accounts?.[p] && (ws.accounts[p].connected ?? ws.accounts[p].accessToken)))
          if (notConnected.length) return fail(`Not connected in this workspace: ${notConnected.join(", ")}.`)
          update.platforms = args.platforms
          update.platform = args.platforms.length === 1 ? args.platforms[0] : "multiple"
        }
        if (args.mediaUrls) {
          update.mediaUrls = args.mediaUrls
          update.mediaUrl = args.mediaUrls[0] || null
          update.contentType = args.mediaUrls.length ? post.data.contentType === "video" ? "video" : "image" : "text"
        }
        if (args.caption) {
          update.content = args.caption
          update.title = args.caption.substring(0, 50)
          update.description = args.caption.substring(0, 100)
        }

        await post.ref.update(update)
        return json({ success: true, post: publicPost(args.postId, { ...post.data, ...update }) })
      } catch (e: any) {
        return fail(e.message)
      }
    }
  )

  server.registerTool(
    "delete_post",
    {
      title: "Delete a scheduled or failed post",
      description: "Deletes a post that is scheduled or failed. Published posts are not touched. This cannot be undone.",
      inputSchema: { postId: z.string() },
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    },
    async ({ postId }, extra) => {
      const { uid, canWrite } = who(extra as Extra)
      const denied = needWrite(canWrite)
      if (denied) return denied

      const post = await loadOwnPost(uid, postId)
      if (!post) return fail("Post not found")
      if (!["scheduled", "failed"].includes(post.data.status)) return fail(`Only scheduled or failed posts can be deleted. This one is ${post.data.status}.`)
      await post.ref.delete()
      return json({ success: true })
    }
  )

  server.registerTool(
    "list_accounts",
    {
      title: "List connected accounts",
      description: "Shows connected social accounts with follower counts and sync status. Tokens are never returned.",
      inputSchema: { workspaceId },
      annotations: readOnly,
    },
    async (args, extra) => {
      try {
        const { uid } = who(extra as Extra)
        const ws = await resolveWorkspace(uid, args.workspaceId)
        const accounts = Object.entries(ws.accounts || {})
          .filter(([, a]) => a)
          .map(([platform, a]) => publicAccount(platform, a))
        return json({ workspaceId: ws.id, accounts })
      } catch (e: any) {
        return fail(e.message)
      }
    }
  )

  server.registerTool(
    "get_analytics",
    {
      title: "Get analytics",
      description: "Account numbers per platform plus post counts and engagement totals for the last N days. Only numbers Chiyu has stored. Nothing is estimated.",
      inputSchema: { workspaceId, days: z.number().int().min(1).max(365).default(30) },
      annotations: readOnly,
    },
    async (args, extra) => {
      try {
        const { uid } = who(extra as Extra)
        const ws = await resolveWorkspace(uid, args.workspaceId)
        const since = Date.now() - args.days * 24 * 60 * 60 * 1000

        const snap = await adminDb.collection("posts").where("workspaceId", "==", ws.id).get()
        const posts = snap.docs.map((d) => publicPost(d.id, d.data()))
        const inRange = posts.filter((p) => p.scheduledFor && new Date(p.scheduledFor).getTime() >= since)

        const byStatus: Record<string, number> = {}
        for (const p of inRange) byStatus[p.status] = (byStatus[p.status] || 0) + 1

        const published = inRange.filter((p) => p.status === "published" && p.analytics)
        const totals = published.reduce(
          (t, p) => ({
            likes: t.likes + (p.analytics?.likes || 0),
            comments: t.comments + (p.analytics?.comments || 0),
            shares: t.shares + (p.analytics?.shares || 0),
            impressions: t.impressions + (p.analytics?.impressions || 0),
          }),
          { likes: 0, comments: 0, shares: 0, impressions: 0 }
        )

        return json({
          workspaceId: ws.id,
          days: args.days,
          accounts: Object.entries(ws.accounts || {}).filter(([, a]) => a).map(([p, a]) => publicAccount(p, a)),
          posts: { total: inRange.length, byStatus, publishedWithAnalytics: published.length, totals },
          note: "Per-post analytics only exist for posts where the platform returned them.",
        })
      } catch (e: any) {
        return fail(e.message)
      }
    }
  )

  server.registerTool(
    "sync_accounts",
    {
      title: "Refresh account numbers",
      description: "Asks Chiyu to pull fresh follower and engagement numbers from the connected platforms. Skips accounts synced in the last 15 minutes unless force is true.",
      inputSchema: { workspaceId, force: z.boolean().default(false) },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
    async (args, extra) => {
      try {
        const { uid, canWrite } = who(extra as Extra)
        const denied = needWrite(canWrite)
        if (denied) return denied
        const ws = await resolveWorkspace(uid, args.workspaceId)
        return json(await syncWorkspaceAccounts(ws.id, args.force))
      } catch (e: any) {
        return fail(e.message)
      }
    }
  )

  server.registerTool(
    "disconnect_account",
    {
      title: "Disconnect an account",
      description: "Disconnects a social account from the workspace. Only the workspace owner can do this. Scheduled posts for that platform will fail until it is reconnected in Chiyu. Reconnecting needs a browser sign-in, so Claude cannot undo this.",
      inputSchema: { workspaceId, platform: z.enum(PLATFORMS), confirm: z.literal(true).describe("Must be true. Ask the user first.") },
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    },
    async (args, extra) => {
      try {
        const { uid, canWrite } = who(extra as Extra)
        const denied = needWrite(canWrite)
        if (denied) return denied
        const ws = await resolveWorkspace(uid, args.workspaceId)
        if (ws.ownerId !== uid) return fail("Only the workspace owner can disconnect accounts.")
        if (!ws.accounts?.[args.platform]) return fail(`${args.platform} is not connected.`)

        await adminDb.collection("workspaces").doc(ws.id).update({
          [`accounts.${args.platform}`]: FieldValue.delete(),
          updatedAt: new Date().toISOString(),
        })
        return json({ success: true, disconnected: args.platform })
      } catch (e: any) {
        return fail(e.message)
      }
    }
  )

  server.registerTool(
    "create_workspace",
    {
      title: "Create a workspace",
      description: "Creates a new workspace, one per business or brand. Social accounts still have to be connected by the user in Chiyu (browser sign-in).",
      inputSchema: { name: z.string().min(1).max(60), niche: z.string().max(120).optional() },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async ({ name, niche }, extra) => {
      const { uid, canWrite } = who(extra as Extra)
      const denied = needWrite(canWrite)
      if (denied) return denied

      const owned = await adminDb.collection("workspaces").where("memberIds", "array-contains", uid).get()
      if (owned.docs.some((d) => String(d.data().name).toLowerCase() === name.trim().toLowerCase())) {
        return fail(`A workspace named "${name}" already exists.`)
      }
      if (owned.size >= 20) return fail("Workspace limit reached.")

      const now = new Date().toISOString()
      const ref = await adminDb.collection("workspaces").add({
        name: name.trim(),
        ownerId: uid,
        memberIds: [uid],
        createdAt: now,
        updatedAt: now,
        accounts: {},
        settings: {
          niche: niche || "",
          trendCompetitors: [],
          notifications: { email: true, postReminders: true, analyticsUpdates: false },
        },
      })
      return json({ success: true, workspaceId: ref.id, name: name.trim() })
    }
  )

  server.registerTool(
    "list_blog_articles",
    {
      title: "List blog articles",
      description: "Lists the Chiyu blog articles that are live in the repo, newest first.",
      inputSchema: {},
      annotations: readOnly,
    },
    async () =>
      json(
        getAllArticles().map((a) => ({
          slug: a.slug,
          title: a.title,
          datePublished: a.datePublished,
          primaryKeyword: a.keywords?.[0] || null,
          tags: a.tags || [],
        }))
      )
  )

  server.registerTool(
    "get_blog_article",
    {
      title: "Get a blog article",
      description: "Returns one blog article with its meta fields and full body. Read only. New articles are added through the repo, not here.",
      inputSchema: { slug: z.string() },
      annotations: readOnly,
    },
    async ({ slug }) => {
      const article = getArticleBySlug(slug)
      return article ? json(article) : fail("Article not found")
    }
  )
}
