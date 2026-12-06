import { NextResponse } from "next/server"
import { adminDb } from "@/lib/firebase-admin"
import { getAuthedUser } from "@/lib/server-auth"
import { generateKey, MAX_KEYS_PER_USER } from "@/lib/mcp/keys"

export const dynamic = "force-dynamic"

/** Lists the signed-in user's MCP keys. The key itself is never returned again after creation. */
export async function GET(request: Request) {
  const user = await getAuthedUser(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const snap = await adminDb.collection("mcpKeys").where("uid", "==", user.uid).get()
  const keys = snap.docs
    .map((doc) => {
      const d = doc.data()
      return {
        id: doc.id,
        label: d.label,
        scope: d.scope,
        preview: d.preview,
        createdAt: d.createdAt,
        lastUsedAt: d.lastUsedAt || null,
      }
    })
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))

  return NextResponse.json({ keys })
}

/** Creates a key. The full key is shown once in this response. */
export async function POST(request: Request) {
  const user = await getAuthedUser(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const label = String(body.label || "").trim().slice(0, 60) || "Claude"
  const scope = body.scope === "write" ? "write" : "read"

  const existing = await adminDb.collection("mcpKeys").where("uid", "==", user.uid).get()
  if (existing.size >= MAX_KEYS_PER_USER) {
    return NextResponse.json({ error: `You can have up to ${MAX_KEYS_PER_USER} keys. Revoke one first.` }, { status: 400 })
  }

  const { key, hash, preview } = generateKey()
  await adminDb.collection("mcpKeys").doc(hash).set({
    uid: user.uid,
    label,
    scope,
    preview,
    createdAt: new Date().toISOString(),
    lastUsedAt: null,
  })

  return NextResponse.json({ key, id: hash, label, scope, preview })
}

/** Revokes a key. */
export async function DELETE(request: Request) {
  const user = await getAuthedUser(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const id = new URL(request.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 })

  const ref = adminDb.collection("mcpKeys").doc(id)
  const snap = await ref.get()
  if (!snap.exists || snap.data()?.uid !== user.uid) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  await ref.delete()
  return NextResponse.json({ success: true })
}
