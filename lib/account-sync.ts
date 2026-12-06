/**
 * Server-side refresh of connected account numbers.
 * Rule: only write values a platform actually returned. A failed call never
 * replaces good numbers with zeros.
 */
import { adminDb } from "@/lib/firebase-admin"
import config from "@/lib/config"
import { IG_GRAPH } from "@/lib/instagram-login"

export type SyncStatus = "ok" | "reconnect" | "unavailable"

type Metrics = Partial<Record<"followers" | "posts" | "views" | "likes", number>>
type Result = {
  status: SyncStatus
  metrics?: Metrics
  fields?: Record<string, string | null>
}

const MIN_INTERVAL_MS = 15 * 60 * 1000
const TIMEOUT_MS = 8000

const http = (url: string, init: RequestInit = {}) =>
  fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) })

const bearer = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

const num = (value: unknown): number | undefined => {
  if (value === undefined || value === null || value === "") return undefined
  const n = Number(value)
  return Number.isFinite(n) ? n : undefined
}

const failed = (httpStatus: number): Result => ({
  status: httpStatus === 400 || httpStatus === 401 ? "reconnect" : "unavailable",
})

async function oauthRefresh(url: string, body: Record<string, string>, headers: Record<string, string> = {}) {
  const res = await http(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", ...headers },
    body: new URLSearchParams(body),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.access_token) return null
  const fields: Record<string, string | null> = { accessToken: data.access_token }
  if (data.refresh_token) fields.refreshToken = data.refresh_token
  if (data.expires_in) fields.expiresAt = new Date(Date.now() + data.expires_in * 1000).toISOString()
  return { token: data.access_token as string, fields }
}

/** Calls the API, and if the token is rejected, refreshes it once and retries. */
async function withRefresh(
  account: any,
  call: (token: string) => Promise<Response>,
  refresh: (refreshToken: string) => ReturnType<typeof oauthRefresh>,
  parse: (data: any) => Metrics | null
): Promise<Result> {
  let res = await call(account.accessToken)
  let fields: Record<string, string | null> | undefined

  if (res.status === 401) {
    const renewed = account.refreshToken ? await refresh(account.refreshToken) : null
    if (!renewed) return { status: "reconnect" }
    fields = renewed.fields
    res = await call(renewed.token)
  }

  if (!res.ok) return { ...failed(res.status), fields }
  const metrics = parse(await res.json())
  return metrics ? { status: "ok", metrics, fields } : { status: "unavailable", fields }
}

const syncYouTube = (a: any) =>
  withRefresh(
    a,
    (t) => http("https://www.googleapis.com/youtube/v3/channels?part=statistics&mine=true", bearer(t)),
    (rt) =>
      oauthRefresh("https://oauth2.googleapis.com/token", {
        client_id: config.youtube.clientId,
        client_secret: config.youtube.clientSecret,
        refresh_token: rt,
        grant_type: "refresh_token",
      }),
    (d) => {
      const s = d?.items?.[0]?.statistics
      return s ? { followers: num(s.subscriberCount), posts: num(s.videoCount), views: num(s.viewCount) } : null
    }
  )

const syncTikTok = (a: any) =>
  withRefresh(
    a,
    (t) => http("https://open.tiktokapis.com/v2/user/info/?fields=follower_count,video_count,likes_count", bearer(t)),
    (rt) =>
      oauthRefresh("https://open.tiktokapis.com/v2/oauth/token/", {
        client_key: config.tiktok.clientKey,
        client_secret: config.tiktok.clientSecret,
        refresh_token: rt,
        grant_type: "refresh_token",
      }),
    (d) => {
      const u = d?.data?.user
      return u ? { followers: num(u.follower_count), posts: num(u.video_count), likes: num(u.likes_count) } : null
    }
  )

const syncPinterest = (a: any) =>
  withRefresh(
    a,
    (t) => http("https://api.pinterest.com/v5/user_account", bearer(t)),
    (rt) =>
      oauthRefresh(
        "https://api.pinterest.com/v5/oauth/token",
        { grant_type: "refresh_token", refresh_token: rt },
        {
          Authorization: `Basic ${Buffer.from(`${config.pinterest.appId}:${config.pinterest.appSecret}`).toString("base64")}`,
        }
      ),
    (d) => ({ followers: num(d?.follower_count), posts: num(d?.pin_count) })
  )

/** Bluesky profiles are public, so this does not depend on the stored app password. */
async function syncBluesky(a: any): Promise<Result> {
  const actor = a.id || a.identifier || a.username
  if (!actor) return { status: "reconnect" }
  const res = await http(`https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${encodeURIComponent(actor)}`)
  if (!res.ok) return { status: "unavailable" }
  const d = await res.json()
  return {
    status: "ok",
    metrics: { followers: num(d.followersCount) ?? 0, posts: num(d.postsCount) ?? 0 },
    fields: d.avatar ? { profileImage: d.avatar } : undefined,
  }
}

async function countThreads(token: string) {
  let url: string | undefined = `https://graph.threads.net/v1.0/me/threads?fields=id&limit=100&access_token=${token}`
  let total = 0
  for (let page = 0; url && page < 20; page++) {
    const res: Response = await http(url)
    if (!res.ok) return undefined
    const data: any = await res.json()
    total += data.data?.length ?? 0
    url = data.paging?.next
  }
  // If there are still more pages, the total is incomplete, so keep the old value.
  return url ? undefined : total
}

async function syncThreads(a: any): Promise<Result> {
  let token: string = a.accessToken
  const me = await http(`https://graph.threads.net/v1.0/me?fields=id,username&access_token=${token}`)
  if (!me.ok) return failed(me.status)
  const profile = await me.json()

  // Long-lived Threads tokens last 60 days and can be extended while still valid.
  let fields: Record<string, string | null> | undefined
  const refreshedAt = Date.parse(a.tokenRefreshedAt || a.connectedAt || "") || 0
  if (Date.now() - refreshedAt > 7 * 86400000) {
    const res = await http(`https://graph.threads.net/refresh_access_token?grant_type=th_refresh_token&access_token=${token}`)
    const data = res.ok ? await res.json() : null
    if (data?.access_token) {
      token = data.access_token
      fields = {
        accessToken: token,
        tokenRefreshedAt: new Date().toISOString(),
        expiresAt: data.expires_in ? new Date(Date.now() + data.expires_in * 1000).toISOString() : null,
      }
    }
  }

  const insights = await http(
    `https://graph.threads.net/v1.0/${profile.id}/threads_insights?metric=followers_count&access_token=${token}`
  )
  let followers: number | undefined
  if (insights.ok) {
    const first = (await insights.json())?.data?.[0]
    followers = num(first?.total_value?.value ?? first?.values?.[0]?.value)
  }
  const posts = await countThreads(token)

  if (followers === undefined && posts === undefined) return { status: "unavailable", fields }
  return { status: followers === undefined ? "unavailable" : "ok", metrics: { followers, posts }, fields }
}

/** Accounts signed in directly on Instagram keep their 60 day token alive here. */
async function syncInstagramDirect(a: any): Promise<Result> {
  let token: string = a.accessToken
  let fields: Record<string, string | null> | undefined
  if (Date.now() - (Date.parse(a.tokenRefreshedAt || "") || 0) > 7 * 86400000) {
    const res = await http(`${IG_GRAPH}/refresh_access_token?grant_type=ig_refresh_token&access_token=${token}`)
    const data = res.ok ? await res.json() : null
    if (data?.access_token) {
      token = data.access_token
      fields = {
        accessToken: token,
        tokenRefreshedAt: new Date().toISOString(),
        expiresAt: data.expires_in ? new Date(Date.now() + data.expires_in * 1000).toISOString() : null,
      }
    }
  }
  const res = await http(`${IG_GRAPH}/me?fields=followers_count,media_count&access_token=${token}`)
  if (!res.ok) return { ...failed(res.status), fields }
  const body = await res.json()
  const d = body?.data?.[0] || body
  return { status: "ok", metrics: { followers: num(d.followers_count), posts: num(d.media_count) }, fields }
}

async function syncInstagram(a: any): Promise<Result> {
  if (a.loginType === "instagram") return syncInstagramDirect(a)
  if (!a.id) return { status: "reconnect" }
  const query = `fields=followers_count,media_count&access_token=${a.accessToken}`
  let res = await http(`https://graph.facebook.com/v${config.instagram.apiVersion}/${a.id}?${query}`)
  if (!res.ok) res = await http(`https://graph.instagram.com/me?${query}`)
  if (!res.ok) return failed(res.status)
  const d = await res.json()
  return { status: "ok", metrics: { followers: num(d.followers_count), posts: num(d.media_count) } }
}

async function syncFacebook(a: any): Promise<Result> {
  if (!a.id) return { status: "reconnect" }
  const res = await http(
    `https://graph.facebook.com/v${config.facebook.apiVersion}/${a.id}?fields=followers_count,fan_count&access_token=${a.accessToken}`
  )
  if (!res.ok) return failed(res.status)
  const d = await res.json()
  return { status: "ok", metrics: { followers: num(d.followers_count ?? d.fan_count) } }
}

/**
 * LinkedIn does not share follower or post counts with normal apps, so we do not
 * ask for them. Posts is the number of posts Chiyu itself published to LinkedIn.
 */
async function syncLinkedIn(a: any, workspaceId?: string): Promise<Result> {
  const check = await http("https://api.linkedin.com/v2/userinfo", bearer(a.accessToken))
  if (check.status === 401) return { status: "reconnect" }
  if (!workspaceId) return { status: "ok" }
  const snap = await adminDb
    .collection("posts")
    .where("workspaceId", "==", workspaceId)
    .where("status", "in", ["published", "partial"])
    .get()
  const posts = snap.docs.filter((d) => d.data().platformResults?.linkedin?.success).length
  return { status: "ok", metrics: { posts } }
}

const SYNCERS: Record<string, (account: any, workspaceId?: string) => Promise<Result>> = {
  youtube: syncYouTube,
  tiktok: syncTikTok,
  pinterest: syncPinterest,
  bluesky: syncBluesky,
  threads: syncThreads,
  instagram: syncInstagram,
  facebook: syncFacebook,
  linkedin: syncLinkedIn,
}

export async function syncWorkspaceAccounts(workspaceId: string, force = false) {
  const ref = adminDb.collection("workspaces").doc(workspaceId)
  const accounts: Record<string, any> = (await ref.get()).data()?.accounts || {}
  const statuses: Record<string, SyncStatus> = {}
  let changed = false

  await Promise.all(
    Object.entries(accounts).map(async ([platform, account]) => {
      const sync = SYNCERS[platform]
      if (!sync || !account) return

      const lastAttempt = Date.parse(account.lastSyncAttemptAt || "") || 0
      if (!force && Date.now() - lastAttempt < MIN_INTERVAL_MS) return

      let result: Result
      try {
        result =
          account.accessToken || platform === "bluesky" ? await sync(account, workspaceId) : { status: "reconnect" }
      } catch (error: any) {
        // Log the type only: request URLs can contain access tokens.
        console.warn(`Account sync failed for ${platform}: ${error?.name || "Error"}`)
        result = { status: "unavailable" }
      }

      const now = new Date().toISOString()
      const update: Record<string, unknown> = {
        [`accounts.${platform}.syncStatus`]: result.status,
        [`accounts.${platform}.lastSyncAttemptAt`]: now,
      }
      for (const [key, value] of Object.entries(result.fields || {})) {
        update[`accounts.${platform}.${key}`] = value
      }
      const metrics = Object.entries(result.metrics || {}).filter(([, v]) => v !== undefined)
      for (const [key, value] of metrics) update[`accounts.${platform}.${key}`] = value
      if (metrics.length) update[`accounts.${platform}.updatedAt`] = now

      // Skip accounts that were disconnected while we were fetching.
      await adminDb.runTransaction(async (tx) => {
        const current = (await tx.get(ref)).data()?.accounts?.[platform]
        if (current) tx.update(ref, update)
      })

      statuses[platform] = result.status
      changed = true
      console.log(`Account sync ${platform}: ${result.status}`)
    })
  )

  return { changed, statuses }
}
