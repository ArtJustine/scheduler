"use client"

import { useCallback, useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import { authFetch } from "@/lib/auth-fetch"
import { Copy, KeyRound, Trash2 } from "lucide-react"

type Key = { id: string; label: string; scope: "read" | "write"; preview: string; createdAt: string; lastUsedAt: string | null }

export function McpCard() {
  const { toast } = useToast()
  const [keys, setKeys] = useState<Key[]>([])
  const [label, setLabel] = useState("Claude")
  const [scope, setScope] = useState<"read" | "write">("write")
  const [busy, setBusy] = useState(false)
  const [newKey, setNewKey] = useState<string | null>(null)

  const url = typeof window !== "undefined" ? `${window.location.origin}/api/mcp` : "/api/mcp"

  const load = useCallback(async () => {
    const res = await authFetch("/api/mcp-keys")
    if (res.ok) setKeys((await res.json()).keys)
  }, [])

  useEffect(() => {
    load().catch(() => {})
  }, [load])

  const copy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => toast({ title: "Copied" }))
  }

  const create = async () => {
    setBusy(true)
    try {
      const res = await authFetch("/api/mcp-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, scope }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Could not create key")
      setNewKey(data.key)
      await load()
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" })
    } finally {
      setBusy(false)
    }
  }

  const revoke = async (id: string) => {
    const res = await authFetch(`/api/mcp-keys?id=${id}`, { method: "DELETE" })
    if (res.ok) {
      setKeys((k) => k.filter((x) => x.id !== id))
      toast({ title: "Key revoked" })
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="h-5 w-5" /> Claude connection (MCP)
        </CardTitle>
        <CardDescription>
          Let Claude read your analytics and schedule posts. In Claude, add a custom connector with the URL below and a request header named Authorization with the value Bearer plus your key.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input readOnly value={url} />
          <Button variant="outline" size="icon" onClick={() => copy(url)}>
            <Copy className="h-4 w-4" />
          </Button>
        </div>

        {newKey && (
          <div className="rounded-md border border-primary/30 bg-primary/5 p-3 space-y-2">
            <p className="text-sm font-medium">Copy this key now. You will not see it again.</p>
            <div className="flex gap-2">
              <Input readOnly value={`Bearer ${newKey}`} />
              <Button variant="outline" size="icon" onClick={() => copy(`Bearer ${newKey}`)}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Input className="max-w-[200px]" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Key name" />
          <select
            className="h-10 rounded-md border bg-background px-3 text-sm"
            value={scope}
            onChange={(e) => setScope(e.target.value as "read" | "write")}
          >
            <option value="write">Read and write</option>
            <option value="read">Read only</option>
          </select>
          <Button onClick={create} disabled={busy}>
            Create key
          </Button>
        </div>

        <div className="space-y-2">
          {keys.map((k) => (
            <div key={k.id} className="flex items-center justify-between rounded-md border p-3 text-sm">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{k.label}</span>
                  <Badge variant="secondary">{k.scope === "write" ? "Read and write" : "Read only"}</Badge>
                </div>
                <p className="text-muted-foreground">
                  {k.preview}... · {k.lastUsedAt ? `Last used ${new Date(k.lastUsedAt).toLocaleDateString()}` : "Never used"}
                </p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => revoke(k.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
