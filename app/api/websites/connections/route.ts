import { NextResponse } from "next/server"
import { adminDb } from "@/lib/firebase-admin"
import { getAuthedUser } from "@/lib/server-auth"
import { createConnection, deleteConnection } from "@/lib/articles/connections"

export const dynamic = "force-dynamic"
export const maxDuration = 60

async function member(request: Request, workspaceId: string | null) {
  const user = await getAuthedUser(request)
  if (!user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  if (!workspaceId) return { error: NextResponse.json({ error: "workspaceId is required" }, { status: 400 }) }
  const snap = await adminDb.collection("workspaces").doc(workspaceId).get()
  if (!snap.exists || !snap.data()?.memberIds?.includes(user.uid)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) }
  }
  return { user }
}

/** Connect a WordPress or Shopify site. The login is checked first, then stored encrypted. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const { user, error } = await member(request, body.workspaceId ?? null)
  if (error) return error
  try {
    let input
    if (body.platform === "wordpress") {
      input = { platform: "wordpress" as const, url: String(body.url || ""), username: String(body.username || ""), appPassword: String(body.appPassword || "") }
    } else if (body.platform === "shopify") {
      input = { platform: "shopify" as const, storeDomain: String(body.storeDomain || ""), accessToken: String(body.accessToken || "") }
    } else {
      return NextResponse.json({ error: "platform must be wordpress or shopify" }, { status: 400 })
    }
    const id = await createConnection(body.workspaceId, user!.uid, input)
    return NextResponse.json({ id })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}

export async function DELETE(request: Request) {
  const sp = new URL(request.url).searchParams
  const { error } = await member(request, sp.get("workspaceId"))
  if (error) return error
  try {
    await deleteConnection(sp.get("workspaceId")!, sp.get("id") || "")
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 409 })
  }
}
