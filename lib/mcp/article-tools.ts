import { z } from "zod"
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { adminDb } from "@/lib/firebase-admin"
import { SITES, SITE_IDS, FEWMACSLATR_CATEGORIES, FYXX_IMAGE_HOST, FYXX_DEFAULT_IMAGE, SMARTERHOME_DEFAULT_IMAGE, type SiteId } from "@/lib/articles/sites"
import { resolveWorkspace } from "@/lib/mcp/workspace"
import { isSiteConnected, setSiteConnected, isAdminUid } from "@/lib/articles/websites"
import { listConnections, getConnectionForWorkspace } from "@/lib/articles/connections"

/**
 * Article scheduling tools. Articles are saved in Chiyu and committed to the site's repo at the
 * scheduled time by the cron job. Medium has no working API for new accounts, so this prepares
 * a Medium import link once the article is live instead.
 */

type Extra = { authInfo?: { clientId?: string; scopes?: string[] } }
const json = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] })
const fail = (message: string) => ({ isError: true, content: [{ type: "text" as const, text: message }] })

function who(extra: Extra) {
  const uid = extra.authInfo?.clientId
  if (!uid) throw new Error("Not signed in")
  return { uid, canWrite: !!extra.authInfo?.scopes?.includes("write") }
}
const readOnlyMsg = "This key is read-only. Create a key with write access in Chiyu Settings to do this."

const MIN_LEAD_MS = 5 * 60 * 1000
const MAX_LEAD_MS = 365 * 24 * 60 * 60 * 1000
const slugRe = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const toSlug = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100).replace(/-+$/, "")

function checkTime(iso: string) {
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return "scheduledFor must be an ISO date with a time zone, like 2026-12-10T09:00:00+08:00."
  if (t < Date.now() + MIN_LEAD_MS) return "scheduledFor must be at least 5 minutes in the future."
  if (t > Date.now() + MAX_LEAD_MS) return "scheduledFor is more than a year away."
  return null
}

function problems(site: SiteId, a: { title: string; description: string; body: string; slug: string; category?: string; image?: string }) {
  if (!slugRe.test(a.slug)) return "slug must be lowercase letters, numbers and hyphens."
  if (a.description.length > 160) return `description is ${a.description.length} characters. Keep it to 160 or less.`
  if (/^#\s/m.test(a.body)) return "Do not put an H1 (# Title) in the body. The page already shows the title. Use ## for headings."
  if (site === "fewmacslatr") {
    if (!a.category || !(FEWMACSLATR_CATEGORIES as readonly string[]).includes(a.category)) {
      return `Few Macs Latr needs a category: ${FEWMACSLATR_CATEGORIES.join(", ")}.`
    }
  }
  if (site === "fyxx" && a.image) {
    try {
      const u = new URL(a.image)
      if (u.protocol !== "https:" || u.hostname !== FYXX_IMAGE_HOST) throw new Error()
    } catch {
      return `Fyxx only shows images from ${FYXX_IMAGE_HOST}. Use an Unsplash image link, or leave image out for the default.`
    }
  }
  if (site === "smarterhomeph" && a.image) {
    try {
      if (new URL(a.image).protocol !== "https:") throw new Error()
    } catch {
      return "image must be an https link, or leave it out for the default."
    }
  }
  return null
}

const publicArticle = (id: string, a: any) => ({
  id,
  site: a.site,
  connectionId: a.connectionId || null,
  title: a.title,
  slug: a.slug,
  category: a.category || null,
  status: a.status,
  scheduledFor: a.scheduledFor,
  publishedAt: a.publishedAt || null,
  liveUrl: a.liveUrl || null,
  commitUrl: a.commitUrl || null,
  error: a.error || null,
})

async function loadOwn(uid: string, id: string) {
  const ref = adminDb.collection("articles").doc(id)
  const snap = await ref.get()
  return snap.exists && snap.data()?.userId === uid ? { ref, data: snap.data()! } : null
}

export function registerArticleTools(server: McpServer) {
  const readOnly = { readOnlyHint: true, openWorldHint: false }
  const site = z.enum(SITE_IDS as [SiteId, ...SiteId[]])

  const workspaceId = z.string().optional().describe("Workspace ID. Leave out to use the active workspace.")

  server.registerTool(
    "list_article_sites",
    {
      title: "List article sites",
      description: "Sites Chiyu can publish articles to, whether each is connected in the workspace, and what each one needs.",
      inputSchema: { workspaceId },
      annotations: readOnly,
    },
    async (args, extra) => {
      try {
        const { uid } = who(extra as Extra)
        const ws = await resolveWorkspace(uid, args.workspaceId)
        const admin = await isAdminUid(uid)
        const connections = await listConnections(ws.id)
        return json({
          workspaceId: ws.id,
          // WordPress and Shopify sites the user connected themselves. Schedule to these with connectionId.
          connections: connections.map((c) => ({
            connectionId: c.id,
            platform: c.platform,
            name: c.name,
            url: c.url,
            needs: "title, description, body. Optional: category (WordPress matches an existing category by name), image (Shopify only, https link), keywords",
          })),
          sites: (admin ? SITE_IDS : []).map((id) => ({
            site: id,
            name: SITES[id].name,
            connected: isSiteConnected(ws, id),
            needs: id === "fewmacslatr" ? `category (${FEWMACSLATR_CATEGORIES.join(", ")}), keywords, excerpt, type (News or Explainer)` : id === "fyxx" ? `title, description, body. Optional: category (free text), image (an images.unsplash.com link)` : id === "smarterhomeph" ? `title, description, body. Optional: category (free text), image (any https image link)` : "title, description, body",
          })),
        })
      } catch (e: any) {
        return fail(e.message)
      }
    }
  )

  server.registerTool(
    "connect_website",
    {
      title: "Connect or disconnect a website",
      description: "Connects a site to a workspace so articles can be scheduled to it. Same as the Websites card on the Connections page. Disconnect is blocked while articles are still scheduled for the site.",
      inputSchema: { site, workspaceId, connected: z.boolean() },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (args, extra) => {
      try {
        const { uid, canWrite } = who(extra as Extra)
        if (!canWrite) return fail(readOnlyMsg)
        if (!(await isAdminUid(uid))) return fail("These built-in sites are not available on this account. Connect your own WordPress or Shopify site on the Connections page in Chiyu.")
        const ws = await resolveWorkspace(uid, args.workspaceId)
        await setSiteConnected(ws.id, args.site, args.connected)
        return json({ success: true, workspaceId: ws.id, site: args.site, connected: args.connected })
      } catch (e: any) {
        return fail(e.message)
      }
    }
  )

  server.registerTool(
    "schedule_article",
    {
      title: "Schedule an article",
      description:
        "Schedules an article for one of the sites, or for a WordPress or Shopify site the user connected (connectionId). At the scheduled time Chiyu publishes it. Body is markdown-lite: ## and ### headings, lists, **bold**, [links](url). No H1 and no images yet.",
      inputSchema: {
        site: site.optional().describe("One of the built-in sites. Leave out when using connectionId."),
        connectionId: z.string().optional().describe("A WordPress or Shopify site from list_article_sites. Use this instead of site."),
        workspaceId,
        title: z.string().min(5).max(120),
        slug: z.string().max(100).optional().describe("Lowercase-with-hyphens. Defaults to the title. Put the primary keyword in it."),
        description: z.string().min(20).max(160).describe("Meta description, 160 characters max."),
        excerpt: z.string().max(300).optional(),
        body: z.string().min(300).max(60000),
        scheduledFor: z.string().describe("ISO date and time with time zone, at least 5 minutes from now."),
        keywords: z.array(z.string()).max(10).default([]),
        category: z.string().optional().describe("Few Macs Latr needs one of its fixed categories. Fyxx takes free text, like Home Improvement."),
        image: z.string().url().optional().describe("Fyxx and Smarter Home PH only. Fyxx needs an images.unsplash.com link, Smarter Home PH takes any https image link. Leave out for the default."),
        type: z.enum(["News", "Explainer"]).optional().describe("Few Macs Latr only."),
        author: z.string().max(60).default("Art Gonzales"),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
    },
    async (args, extra) => {
      try {
        const { uid, canWrite } = who(extra as Extra)
        if (!canWrite) return fail(readOnlyMsg)
        if (!args.site && !args.connectionId) return fail("Give either site or connectionId. Use list_article_sites to see what is connected.")
        if (args.site && args.connectionId) return fail("Give site or connectionId, not both.")
        const slug = args.slug || toSlug(args.title)
        const err = checkTime(args.scheduledFor) || problems((args.site || "artgonzales-dev") as SiteId, { ...args, slug, ...(args.connectionId ? { category: undefined } : {}) })
        if (err) return fail(err)

        const ws = await resolveWorkspace(uid, args.workspaceId)
        let platform: string | null = null
        if (args.connectionId) {
          const conn = await getConnectionForWorkspace(ws.id, args.connectionId)
          if (!conn) return fail("That website is not connected to this workspace. Use list_article_sites to see the connectionId values.")
          platform = conn.platform
          if (args.image && platform !== "shopify") return fail("image is only supported for Shopify sites. Leave it out for WordPress.")
          if (args.image && new URL(args.image).protocol !== "https:") return fail("image must be an https link.")
        } else {
          if (!(await isAdminUid(uid))) return fail("This site is not available on this account. Connect your own WordPress or Shopify site on the Connections page in Chiyu.")
          if (!isSiteConnected(ws, args.site!)) {
            return fail(`${SITES[args.site!].name} is not connected to this workspace. Connect it on the Connections page, or use connect_website.`)
          }
        }

        const dupes = await adminDb.collection("articles").where("userId", "==", uid).where("slug", "==", slug).get()
        if (dupes.docs.some((d) => (args.connectionId ? d.data().connectionId === args.connectionId : d.data().site === args.site) && ["scheduled", "publishing", "published"].includes(d.data().status))) {
          return fail(`There is already an article with the slug "${slug}" for this site.`)
        }

        const now = new Date().toISOString()
        const ref = await adminDb.collection("articles").add({
          userId: uid,
          workspaceId: ws.id,
          site: args.connectionId ? platform : args.site,
          connectionId: args.connectionId || null,
          title: args.title,
          slug,
          description: args.description,
          excerpt: args.excerpt || args.description,
          body: args.body,
          keywords: args.keywords,
          category: args.category || null,
          image: args.connectionId ? args.image || null : args.site === "fyxx" ? args.image || FYXX_DEFAULT_IMAGE : args.site === "smarterhomeph" ? args.image || SMARTERHOME_DEFAULT_IMAGE : null,
          type: args.type || "Explainer",
          author: args.author,
          scheduledFor: new Date(args.scheduledFor).toISOString(),
          status: "scheduled",
          source: "mcp",
          createdAt: now,
          updatedAt: now,
        })
        return json({
          success: true,
          articleId: ref.id,
          slug,
          scheduledFor: new Date(args.scheduledFor).toISOString(),
          note: "Goes out within about 5 minutes after that time. The site redeploys after the commit.",
        })
      } catch (e: any) {
        return fail(e.message)
      }
    }
  )

  server.registerTool(
    "list_articles",
    {
      title: "List scheduled articles",
      description: "Lists articles scheduled through Chiyu, soonest first.",
      inputSchema: { site: z.string().optional(), connectionId: z.string().optional(), status: z.enum(["scheduled", "publishing", "published", "failed"]).optional() },
      annotations: readOnly,
    },
    async (args, extra) => {
      const { uid } = who(extra as Extra)
      const snap = await adminDb.collection("articles").where("userId", "==", uid).get()
      const list = snap.docs
        .map((d) => publicArticle(d.id, d.data()))
        .filter((a) => (!args.site || a.site === args.site) && (!args.connectionId || a.connectionId === args.connectionId) && (!args.status || a.status === args.status))
        .sort((a, b) => a.scheduledFor.localeCompare(b.scheduledFor))
      return json(list.slice(0, 50))
    }
  )

  server.registerTool(
    "get_article",
    {
      title: "Get an article",
      description: "Returns one scheduled article. Once live, includes the Medium import steps.",
      inputSchema: { articleId: z.string() },
      annotations: readOnly,
    },
    async ({ articleId }, extra) => {
      const { uid } = who(extra as Extra)
      const found = await loadOwn(uid, articleId)
      if (!found) return fail("Article not found")
      const d = found.data
      return json({
        ...publicArticle(articleId, d),
        description: d.description,
        keywords: d.keywords,
        body: d.body,
        medium:
          d.status === "published"
            ? {
                importUrl: d.liveUrl,
                steps: [
                  "On Medium, open the menu, then Stories, then Import a story.",
                  "Paste the importUrl. Medium keeps a canonical link back to your site.",
                  "Check the formatting, add tags, then schedule or publish.",
                ],
              }
            : null,
      })
    }
  )

  server.registerTool(
    "update_article",
    {
      title: "Edit a scheduled article",
      description: "Changes an article that has not gone out yet.",
      inputSchema: {
        articleId: z.string(),
        title: z.string().min(5).max(120).optional(),
        description: z.string().min(20).max(160).optional(),
        excerpt: z.string().max(300).optional(),
        body: z.string().min(300).max(60000).optional(),
        scheduledFor: z.string().optional(),
        keywords: z.array(z.string()).max(10).optional(),
        category: z.string().optional(),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ articleId, ...changes }, extra) => {
      try {
        const { uid, canWrite } = who(extra as Extra)
        if (!canWrite) return fail(readOnlyMsg)
        const found = await loadOwn(uid, articleId)
        if (!found) return fail("Article not found")
        if (found.data.status !== "scheduled" && found.data.status !== "failed") return fail(`Only scheduled or failed articles can be edited. This one is ${found.data.status}.`)

        const next: any = { ...found.data, ...Object.fromEntries(Object.entries(changes).filter(([, v]) => v !== undefined)) }
        const err = (changes.scheduledFor ? checkTime(changes.scheduledFor) : null) || problems(next.site, next)
        if (err) return fail(err)

        const update: any = { ...Object.fromEntries(Object.entries(changes).filter(([, v]) => v !== undefined)), updatedAt: new Date().toISOString() }
        if (changes.scheduledFor) update.scheduledFor = new Date(changes.scheduledFor).toISOString()
        // Editing a failed article puts it back in the queue
        if (found.data.status === "failed") { update.status = "scheduled"; update.error = null }
        await found.ref.update(update)
        return json({ success: true })
      } catch (e: any) {
        return fail(e.message)
      }
    }
  )

  server.registerTool(
    "delete_article",
    {
      title: "Delete a scheduled article",
      description: "Deletes an article that has not gone out. Published articles stay on the site. Remove those in the site repo.",
      inputSchema: { articleId: z.string() },
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    },
    async ({ articleId }, extra) => {
      const { uid, canWrite } = who(extra as Extra)
      if (!canWrite) return fail(readOnlyMsg)
      const found = await loadOwn(uid, articleId)
      if (!found) return fail("Article not found")
      if (!["scheduled", "failed"].includes(found.data.status)) return fail(`Only scheduled or failed articles can be deleted. This one is ${found.data.status}.`)
      await found.ref.delete()
      return json({ success: true })
    }
  )
}
