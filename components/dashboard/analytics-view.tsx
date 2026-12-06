"use client"

import { useCallback, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { BarChart3, Eye, Heart, RefreshCw, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AIAnalyticsInsights } from "@/components/dashboard/ai-analytics-insights"
import { useAuth } from "@/lib/auth-provider"
import { getSocialAccounts, syncSocialAccounts } from "@/lib/firebase/social-accounts"
import { getActiveWorkspace } from "@/lib/firebase/workspaces"
import { getScheduledPosts } from "@/lib/firebase/posts"
import { formatMetric, metricValue, platformName, postHasPlatform, syncLabel, totalMetric } from "@/lib/metrics"
import type { PostType } from "@/types/post"

const PERIODS: Record<string, number> = { week: 7, month: 30, quarter: 90 }

export function AnalyticsView({ showHeading = true }: { showHeading?: boolean }) {
  const { user, loading: authLoading } = useAuth()
  const searchParams = useSearchParams()
  const [accounts, setAccounts] = useState<Record<string, any>>({})
  const [posts, setPosts] = useState<PostType[]>([])
  const [selected, setSelected] = useState(searchParams.get("platform") || "all")
  const [period, setPeriod] = useState("month")
  const [isLoading, setIsLoading] = useState(true)
  const [isSyncing, setIsSyncing] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    setSelected(searchParams.get("platform") || "all")
  }, [searchParams])

  const load = useCallback(async () => {
    if (!user) return
    try {
      const [accountData, postData] = await Promise.all([getSocialAccounts(user.uid), getScheduledPosts(user.uid)])
      setAccounts(accountData as Record<string, any>)
      setPosts(postData)
      setError(false)
    } catch (err) {
      console.error("Analytics: failed to load", err)
      setError(true)
    } finally {
      setIsLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!authLoading) load()
    window.addEventListener("social-accounts-updated", load)
    return () => window.removeEventListener("social-accounts-updated", load)
  }, [authLoading, load])

  const refresh = async () => {
    if (!user) return
    setIsSyncing(true)
    try {
      const workspace = await getActiveWorkspace(user.uid)
      if (workspace) await syncSocialAccounts(workspace.id, true)
      await load()
    } finally {
      setIsSyncing(false)
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-muted-foreground">Could not load your analytics.</p>
        <Button onClick={load}>Try again</Button>
      </div>
    )
  }

  const connected = Object.keys(accounts).filter((p) => accounts[p]?.connected)
  const platforms = selected === "all" ? connected : connected.filter((p) => p === selected)

  const since = Date.now() - PERIODS[period] * 86400000
  const scoped = selected === "all" ? posts : posts.filter((p) => postHasPlatform(p, selected))
  const inPeriod = scoped.filter((p: any) => {
    const time = new Date(p.publishedAt || p.scheduledFor).getTime()
    return time >= since && time <= Date.now()
  })
  const activity = [
    { label: "Published", value: inPeriod.filter((p) => p.status === "published").length },
    { label: "Partly published", value: inPeriod.filter((p: any) => p.status === "partial").length },
    { label: "Failed", value: inPeriod.filter((p) => p.status === "failed").length },
    { label: "Waiting to publish", value: scoped.filter((p) => p.status === "scheduled").length },
  ]

  const totals = [
    { label: "Followers", value: totalMetric(accounts, platforms, "followers"), icon: Users, note: "Followers and subscribers" },
    { label: "Posts", value: totalMetric(accounts, platforms, "posts"), icon: BarChart3, note: "All-time, on the platforms" },
    { label: "Views", value: totalMetric(accounts, platforms, "views"), icon: Eye, note: "All-time, YouTube only" },
    { label: "Likes", value: totalMetric(accounts, platforms, "likes"), icon: Heart, note: "All-time, TikTok only" },
  ]

  const summary = {
    accounts: Object.fromEntries(
      platforms.map((p) => [
        p,
        {
          followers: metricValue(p, accounts[p], "followers"),
          posts: metricValue(p, accounts[p], "posts"),
          views: metricValue(p, accounts[p], "views"),
          likes: metricValue(p, accounts[p], "likes"),
        },
      ])
    ),
    chiyuPostActivity: { days: PERIODS[period], ...Object.fromEntries(activity.map((a) => [a.label, a.value])) },
    note: "null means the platform does not provide that number. There is no historical trend data.",
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          {showHeading && <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>}
          <p className="text-sm text-muted-foreground">Current numbers from your connected accounts</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={selected} onValueChange={setSelected}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All Platforms" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              {connected.map((p) => (
                <SelectItem key={p} value={p}>
                  {platformName(p)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={refresh} disabled={isSyncing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? "animate-spin" : ""}`} />
            {isSyncing ? "Refreshing" : "Refresh"}
          </Button>
        </div>
      </div>

      {platforms.length === 0 ? (
        <div className="text-center py-12 border rounded-lg bg-muted/10">
          <h2 className="text-xl font-semibold mb-2">No connected account</h2>
          <p className="text-muted-foreground">Connect a social media account to view analytics.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            {totals.map((t) => (
              <Card key={t.label}>
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-medium">{t.label}</CardTitle>
                  <t.icon className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatMetric(t.value)}</div>
                  <p className="text-xs text-muted-foreground mt-1">{t.note}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 gap-4">
              <div>
                <CardTitle>Your Chiyu posts</CardTitle>
                <CardDescription>What was sent through Chiyu</CardDescription>
              </div>
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Past week</SelectItem>
                  <SelectItem value="month">Past month</SelectItem>
                  <SelectItem value="quarter">Past quarter</SelectItem>
                </SelectContent>
              </Select>
            </CardHeader>
            <CardContent className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {activity.map((a) => (
                <div key={a.label}>
                  <div className="text-2xl font-bold">{a.value}</div>
                  <p className="text-xs text-muted-foreground">{a.label}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {platforms.map((p) => (
              <Card key={p}>
                <CardHeader>
                  <CardTitle className="text-base">{platformName(p)}</CardTitle>
                  <CardDescription>{accounts[p].username}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {(["followers", "posts", "views", "likes"] as const).map((m) => (
                      <div key={m}>
                        <div className="text-xl font-bold">{formatMetric(metricValue(p, accounts[p], m))}</div>
                        <p className="text-xs text-muted-foreground capitalize">
                          {p === "youtube" && m === "followers" ? "Subscribers" : p === "youtube" && m === "posts" ? "Videos" : m}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className={`text-xs ${accounts[p].syncStatus === "reconnect" ? "text-amber-600" : "text-muted-foreground"}`}>
                    {syncLabel(accounts[p])}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <AIAnalyticsInsights stats={summary} platform={selected} />
        </>
      )}
    </div>
  )
}
