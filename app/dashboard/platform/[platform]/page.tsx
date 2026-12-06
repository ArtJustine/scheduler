"use client"

import { Suspense, use, useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { NoAccounts } from "@/components/dashboard/no-accounts"
import { useAuth } from "@/lib/auth-provider"
import { getSocialAccounts } from "@/lib/firebase/social-accounts"
import { getScheduledPosts } from "@/lib/firebase/posts"
import { formatMetric, metricValue, platformName, supportsMetric, postHasPlatform, syncLabel, upcomingPosts } from "@/lib/metrics"
import { UpcomingPostsList } from "@/components/dashboard/upcoming-posts-list"
import type { PostType } from "@/types/post"

function PlatformView({ platform }: { platform: string }) {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [account, setAccount] = useState<any>(null)
  const [posts, setPosts] = useState<PostType[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const load = useCallback(async () => {
    if (!user) return
    try {
      const [accounts, postData] = await Promise.all([getSocialAccounts(user.uid), getScheduledPosts(user.uid)])
      setAccount((accounts as any)[platform] || null)
      setPosts(postData.filter((p) => postHasPlatform(p, platform)))
    } catch (error) {
      console.error("Platform page: failed to load", error)
    } finally {
      setIsLoading(false)
    }
  }, [user, platform])

  useEffect(() => {
    if (!authLoading) load()
    window.addEventListener("social-accounts-updated", load)
    return () => window.removeEventListener("social-accounts-updated", load)
  }, [authLoading, load])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

  const name = platformName(platform)

  if (!account?.connected) {
    return (
      <NoAccounts
        title={`${name} is not connected yet`}
        message={`Connect ${name} to see your numbers and schedule posts there.`}
        action={`Connect ${name}`}
      />
    )
  }

  const youtube = platform === "youtube"
  const allCards: { label: string; value: string; metric?: "followers" | "posts" | "views" | "likes" }[] = [
    { label: youtube ? "Subscribers" : "Followers", metric: "followers", value: formatMetric(metricValue(platform, account, "followers")) },
    { label: youtube ? "Videos" : "Posts", metric: "posts", value: formatMetric(metricValue(platform, account, "posts")) },
    youtube
      ? { label: "Views", metric: "views", value: formatMetric(metricValue(platform, account, "views")) }
      : { label: "Likes", metric: "likes", value: formatMetric(metricValue(platform, account, "likes")) },
    { label: "Scheduled in Chiyu", value: String(upcomingPosts(posts).length) },
  ]
  const cards = allCards.filter((c) => !c.metric || supportsMetric(platform, c.metric))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{name}</h1>
          <p className="text-sm text-muted-foreground">
            {account.username} · {syncLabel(account, platform)}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => router.push("/dashboard/connections")}>
          Manage connection
        </Button>
      </div>
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{c.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Upcoming {name} posts</CardTitle>
        </CardHeader>
        <CardContent>
          <UpcomingPostsList posts={upcomingPosts(posts).slice(0, 10)} />
        </CardContent>
      </Card>
    </div>
  )
}

export default function PlatformPage({ params }: { params: Promise<{ platform: string }> }) {
  const { platform } = use(params)
  return (
    <Suspense fallback={null}>
      <PlatformView platform={platform.toLowerCase()} />
    </Suspense>
  )
}
