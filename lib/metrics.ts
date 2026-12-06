import type { PostType } from "@/types/post"

export type Metric = "followers" | "posts" | "views" | "likes"

/** Which numbers each platform actually gives us. Everything else shows as a dash. */
const SUPPORTED: Record<string, Metric[]> = {
  youtube: ["followers", "posts", "views"],
  tiktok: ["followers", "posts", "likes"],
  instagram: ["followers", "posts"],
  threads: ["followers", "posts"],
  bluesky: ["followers", "posts"],
  pinterest: ["followers", "posts"],
  linkedin: ["posts"],
  facebook: ["followers"],
}

const NAMES: Record<string, string> = {
  youtube: "YouTube",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  twitter: "X",
}

export const platformName = (p: string) => NAMES[p.toLowerCase()] || p.charAt(0).toUpperCase() + p.slice(1)

/** False when a platform never gives us this number, so the UI can hide the tile. */
export const supportsMetric = (platform: string, metric: Metric) => !!SUPPORTED[platform.toLowerCase()]?.includes(metric)

export function metricValue(platform: string, account: any, metric: Metric): number | null {
  if (!account || !SUPPORTED[platform.toLowerCase()]?.includes(metric)) return null
  const value = Number(account[metric] ?? 0) || 0
  // A zero from a sync that did not work is unknown, not zero.
  if (value === 0 && account.syncStatus && account.syncStatus !== "ok") return null
  return value
}

export const formatMetric = (value: number | null) => (value === null ? "—" : value.toLocaleString())

export function totalMetric(accounts: Record<string, any>, platforms: string[], metric: Metric) {
  const values = platforms
    .map((p) => metricValue(p, accounts[p], metric))
    .filter((v): v is number => v !== null)
  return values.length ? values.reduce((a, b) => a + b, 0) : null
}

export function syncLabel(account: any, platform?: string): string {
  if (!account) return ""
  if (platform?.toLowerCase() === "linkedin" && account.syncStatus !== "reconnect") {
    return "LinkedIn does not share follower counts. Posts counts what Chiyu published."
  }
  const when = account.updatedAt
    ? new Date(account.updatedAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
    : "never"
  if (account.syncStatus === "reconnect") {
    const hasData = ["followers", "posts", "views", "likes"].some((m) => Number(account[m]) > 0)
    return hasData ? `Reconnect needed. Last good data: ${when}` : "Reconnect needed to show your numbers."
  }
  if (account.syncStatus === "unavailable") return `Platform did not share all data. Last update: ${when}`
  return `Updated ${when}`
}

export const postHasPlatform = (post: PostType, platform: string) => {
  const target = platform.toLowerCase()
  return post.platform?.toLowerCase() === target || !!post.platforms?.some((p) => p.toLowerCase() === target)
}

/** A post left in "publishing" for over an hour is not going to finish. */
export function statusLabel(post: any): string {
  if (post.status !== "publishing") return post.status
  const since = Date.parse(post.updatedAt || post.scheduledFor) || 0
  return Date.now() - since > 3600000 ? "did not finish" : "publishing"
}

export const upcomingPosts = (posts: PostType[]) =>
  posts
    .filter((p) => p.status === "scheduled")
    .sort((a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime())

const activityTime = (p: any) => new Date(p.publishedAt || p.updatedAt || p.scheduledFor).getTime() || 0

export const recentActivity = (posts: PostType[]) =>
  posts.filter((p) => p.status !== "scheduled").sort((a, b) => activityTime(b) - activityTime(a))
