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
  linkedin: ["followers", "posts"],
  facebook: ["followers"],
}

const NAMES: Record<string, string> = {
  youtube: "YouTube",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  twitter: "X",
}

export const platformName = (p: string) => NAMES[p.toLowerCase()] || p.charAt(0).toUpperCase() + p.slice(1)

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

export function syncLabel(account: any): string {
  if (!account) return ""
  const when = account.updatedAt
    ? new Date(account.updatedAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
    : "never"
  if (account.syncStatus === "reconnect") return `Reconnect needed. Last good data: ${when}`
  if (account.syncStatus === "unavailable") return `Platform did not share all data. Last update: ${when}`
  return `Updated ${when}`
}

export const postHasPlatform = (post: PostType, platform: string) => {
  const target = platform.toLowerCase()
  return post.platform?.toLowerCase() === target || !!post.platforms?.some((p) => p.toLowerCase() === target)
}

export const upcomingPosts = (posts: PostType[]) =>
  posts
    .filter((p) => p.status === "scheduled")
    .sort((a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime())

const activityTime = (p: any) => new Date(p.publishedAt || p.updatedAt || p.scheduledFor).getTime() || 0

export const recentActivity = (posts: PostType[]) =>
  posts.filter((p) => p.status !== "scheduled").sort((a, b) => activityTime(b) - activityTime(a))
