"use client"

import { useCallback, useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { useAuth } from "@/lib/auth-provider"
import { authFetch } from "@/lib/auth-fetch"
import { getActiveWorkspace } from "@/lib/firebase/workspaces"
import { AlertCircle, ExternalLink, Globe } from "lucide-react"
import { ShopifyIcon, WordPressIcon } from "@/components/dashboard/brand-icons"

type Recent = { id: string; title: string; status: string; scheduledFor: string; liveUrl: string | null; error: string | null }

type Site = {
  id: string
  name: string
  url: string
  connected: boolean
  canPublish: boolean
  scheduledCount: number
  recent: Recent[]
}

type Connection = {
  id: string
  platform: "wordpress" | "shopify"
  platformLabel: string
  name: string
  url: string
  detail: string
  scheduledCount: number
  recent: Recent[]
}

const statusLabel: Record<string, string> = { scheduled: "Scheduled", publishing: "Publishing", published: "Live", failed: "Failed" }

function RecentList({ recent }: { recent: Recent[] }) {
  return (
    <div className="space-y-1 text-sm">
      {recent.length === 0 ? (
        <p className="text-muted-foreground">No articles yet. Ask Claude to schedule one.</p>
      ) : (
        recent.map((a) => (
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
  )
}

export function WebsitesCard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [workspaceId, setWorkspaceId] = useState<string | null>(null)
  const [sites, setSites] = useState<Site[]>([])
  const [connections, setConnections] = useState<Connection[]>([])
  const [canConnect, setCanConnect] = useState(true)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)

  const [adding, setAdding] = useState<null | "wordpress" | "shopify">(null)
  const [saving, setSaving] = useState(false)
  const [wp, setWp] = useState({ url: "", username: "", appPassword: "" })
  const [shop, setShop] = useState({ storeDomain: "", accessToken: "" })

  const apply = (data: any) => {
    setSites(data.websites || [])
    setConnections(data.connections || [])
    setCanConnect(data.canConnect !== false)
  }

  const load = useCallback(async () => {
    if (!user) return
    try {
      const ws = await getActiveWorkspace(user.uid)
      if (!ws) return
      setWorkspaceId(ws.id)
      const res = await authFetch(`/api/websites?workspaceId=${ws.id}`)
      if (res.ok) apply(await res.json())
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
      apply(data)
      toast({ title: site.connected ? `${site.name} disconnected` : `${site.name} connected` })
    } catch (e: any) {
      toast({ title: "Could not update", description: e.message, variant: "destructive" })
    } finally {
      setBusy(null)
    }
  }

  const connect = async () => {
    if (!workspaceId || !adding) return
    setSaving(true)
    try {
      const res = await authFetch("/api/websites/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, platform: adding, ...(adding === "wordpress" ? wp : shop) }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Something went wrong")
      setWp({ url: "", username: "", appPassword: "" })
      setShop({ storeDomain: "", accessToken: "" })
      setAdding(null)
      await load()
      toast({ title: "Website connected" })
    } catch (e: any) {
      toast({ title: "Could not connect", description: e.message, variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  const remove = async (c: Connection) => {
    if (!workspaceId) return
    setBusy(c.id)
    try {
      const res = await authFetch(`/api/websites/connections?workspaceId=${workspaceId}&id=${c.id}`, { method: "DELETE" })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || "Something went wrong")
      await load()
      toast({ title: `${c.name} disconnected` })
    } catch (e: any) {
      toast({ title: "Could not disconnect", description: e.message, variant: "destructive" })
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
        <CardDescription>Connect your blog to schedule articles to it. Chiyu publishes the article at the time you pick.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <div className="flex justify-center p-4">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : (
          <>
            {sites.map((site) => (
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

                {site.connected && <RecentList recent={site.recent} />}
              </div>
            ))}

            {connections.map((c) => (
              <div key={c.id} className="min-w-0 rounded-lg border p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{c.name}</span>
                      <Badge variant="secondary" className="gap-1">{c.platform === "wordpress" ? <WordPressIcon className="h-3 w-3" /> : <ShopifyIcon className="h-3 w-3" />}{c.platformLabel}</Badge>
                    </div>
                    <a href={c.url} target="_blank" rel="noreferrer" className="text-sm text-muted-foreground inline-flex max-w-full items-center gap-1 break-all hover:underline">
                      {c.url.replace("https://", "")} <ExternalLink className="h-3 w-3" />
                    </a>
                    <p className="text-xs text-muted-foreground">{c.detail}</p>
                  </div>
                  <Button variant="outline" size="sm" disabled={busy === c.id} onClick={() => remove(c)}>
                    Disconnect
                  </Button>
                </div>
                <RecentList recent={c.recent} />
              </div>
            ))}

            {sites.length === 0 && connections.length === 0 && !adding && (
              <p className="text-sm text-muted-foreground">No websites yet. Pick WordPress or Shopify below.</p>
            )}

            {!canConnect && (
              <p className="flex items-start gap-2 text-sm text-amber-600">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                Connecting websites is not switched on yet. Try again soon.
              </p>
            )}

            {canConnect && !adding && (
              <div className="flex flex-wrap gap-2 pt-1">
                <Button variant="outline" className="h-11 gap-2 px-4" onClick={() => setAdding("wordpress")}>
                  <WordPressIcon className="h-5 w-5 text-[#21759B]" /> WordPress
                </Button>
                <Button variant="outline" className="h-11 gap-2 px-4" onClick={() => setAdding("shopify")}>
                  <ShopifyIcon className="h-5 w-5 text-[#7AB55C]" /> Shopify
                </Button>
              </div>
            )}

            {adding === "wordpress" && (
              <div className="min-w-0 space-y-4 rounded-lg border p-4">
                <div>
                  <p className="flex items-center gap-2 font-medium"><WordPressIcon className="h-5 w-5 text-[#21759B]" /> Connect WordPress</p>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
                    <li>In WordPress, go to Users, then Profile.</li>
                    <li>Under Application Passwords, type "Chiyu" and click Add New Application Password.</li>
                    <li>Copy the password it shows and paste it below.</li>
                  </ol>
                  <p className="mt-2 text-xs text-muted-foreground">Needs a site on https. Your password is encrypted and never shown again.</p>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="wp-url">Site address</Label>
                    <Input id="wp-url" placeholder="https://yourblog.com" value={wp.url} onChange={(e) => setWp({ ...wp, url: e.target.value })} autoCapitalize="none" autoCorrect="off" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="wp-user">WordPress username</Label>
                    <Input id="wp-user" value={wp.username} onChange={(e) => setWp({ ...wp, username: e.target.value })} autoCapitalize="none" autoCorrect="off" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="wp-pass">Application password</Label>
                    <Input id="wp-pass" type="password" autoComplete="off" placeholder="xxxx xxxx xxxx xxxx xxxx xxxx" value={wp.appPassword} onChange={(e) => setWp({ ...wp, appPassword: e.target.value })} />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" disabled={saving || !wp.url || !wp.username || !wp.appPassword} onClick={connect}>
                    {saving ? "Checking..." : "Connect"}
                  </Button>
                  <Button size="sm" variant="ghost" disabled={saving} onClick={() => setAdding(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {adding === "shopify" && (
              <div className="min-w-0 space-y-4 rounded-lg border p-4">
                <div>
                  <p className="flex items-center gap-2 font-medium"><ShopifyIcon className="h-5 w-5 text-[#7AB55C]" /> Connect Shopify blog</p>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
                    <li>In Shopify admin, go to Settings, then Apps and sales channels, then Develop apps.</li>
                    <li>Create an app called "Chiyu" and give it the Admin API permissions read_content and write_content.</li>
                    <li>Install the app, then copy the Admin API access token. Shopify only shows it once.</li>
                  </ol>
                  <p className="mt-2 text-xs text-muted-foreground">Articles go to your store's first blog. Your token is encrypted and never shown again.</p>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="shop-domain">Store address</Label>
                    <Input id="shop-domain" placeholder="your-store.myshopify.com" value={shop.storeDomain} onChange={(e) => setShop({ ...shop, storeDomain: e.target.value })} autoCapitalize="none" autoCorrect="off" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="shop-token">Admin API access token</Label>
                    <Input id="shop-token" type="password" autoComplete="off" placeholder="shpat_..." value={shop.accessToken} onChange={(e) => setShop({ ...shop, accessToken: e.target.value })} />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" disabled={saving || !shop.storeDomain || !shop.accessToken} onClick={connect}>
                    {saving ? "Checking..." : "Connect"}
                  </Button>
                  <Button size="sm" variant="ghost" disabled={saving} onClick={() => setAdding(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
