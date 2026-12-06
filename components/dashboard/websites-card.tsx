"use client"

import { useCallback, useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import { useAuth } from "@/lib/auth-provider"
import { authFetch } from "@/lib/auth-fetch"
import { getActiveWorkspace } from "@/lib/firebase/workspaces"
import { AlertCircle, ExternalLink, Globe } from "lucide-react"

type Site = {
  id: string
  name: string
  url: string
  connected: boolean
  canPublish: boolean
  scheduledCount: number
  recent: { id: string; title: string; status: string; scheduledFor: string; liveUrl: string | null; error: string | null }[]
}

const statusLabel: Record<string, string> = { scheduled: "Scheduled", publishing: "Publishing", published: "Live", failed: "Failed" }

export function WebsitesCard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [workspaceId, setWorkspaceId] = useState<string | null>(null)
  const [sites, setSites] = useState<Site[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!user) return
    try {
      const ws = await getActiveWorkspace(user.uid)
      if (!ws) return
      setWorkspaceId(ws.id)
      const res = await authFetch(`/api/websites?workspaceId=${ws.id}`)
      if (res.ok) setSites((await res.json()).websites)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  const toggle = async (site: Site) => {
    if (!workspaceId) return
    setBusy(site.id)
    try {
      const res = await authFetch("/api/websites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, site: site.id, connected: !site.connected }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Something went wrong")
      setSites(data.websites)
      toast({ title: site.connected ? `${site.name} disconnected` : `${site.name} connected` })
    } catch (e: any) {
      toast({ title: "Could not update", description: e.message, variant: "destructive" })
    } finally {
      setBusy(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="h-5 w-5" /> Websites
        </CardTitle>
        <CardDescription>Connect a site to schedule articles to it. Chiyu adds the article to the site at the time you pick.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <div className="flex justify-center p-4">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : (
          sites.map((site) => (
            <div key={site.id} className="min-w-0 rounded-lg border p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{site.name}</span>
                    <Badge variant={site.connected ? "default" : "secondary"}>{site.connected ? "Connected" : "Not connected"}</Badge>
                  </div>
                  <a href={site.url} target="_blank" rel="noreferrer" className="text-sm text-muted-foreground inline-flex max-w-full items-center gap-1 break-all hover:underline">
                    {site.url.replace("https://", "")} <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <Button variant={site.connected ? "outline" : "default"} size="sm" disabled={busy === site.id} onClick={() => toggle(site)}>
                  {site.connected ? "Disconnect" : "Connect"}
                </Button>
              </div>

              {site.connected && !site.canPublish && (
                <p className="flex items-start gap-2 text-sm text-amber-600">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  Publishing is not set up yet. Add the GitHub token in Vercel, then articles can go out.
                </p>
              )}

              {site.connected && (
                <div className="space-y-1 text-sm">
                  {site.recent.length === 0 ? (
                    <p className="text-muted-foreground">No articles yet. Ask Claude to schedule one.</p>
                  ) : (
                    site.recent.map((a) => (
                      <div key={a.id} className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                        <span className="min-w-0 sm:truncate">{a.title}</span>
                        <span className="flex flex-wrap items-center gap-2 text-muted-foreground sm:shrink-0">
                          {a.status === "scheduled" ? new Date(a.scheduledFor).toLocaleString() : null}
                          <Badge variant={a.status === "failed" ? "destructive" : "secondary"}>{statusLabel[a.status] || a.status}</Badge>
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
