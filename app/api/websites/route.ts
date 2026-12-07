import { NextResponse } from "next/server"
import { adminDb } from "@/lib/firebase-admin"
import { getAuthedUser } from "@/lib/server-auth"
import { SITE_IDS, type SiteId } from "@/lib/articles/sites"
import { getWebsites, setSiteConnected } from "@/lib/articles/websites"
import { listConnections } from "@/lib/articles/connections"
import { encryptionReady } from "@/lib/crypto"

export const dynamic = "force-dynamic"

async function memberWorkspace(request: Request, workspaceId: string | null) {
  const user = await getAuthedUser(request)
  if (!user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  if (!workspaceId) return { error: NextResponse.json({ error: "workspaceId is required" }, { status: 400 }) }
  const snap = await adminDb.collection("workspaces").doc(workspaceId).get()
  if (!snap.exists || !snap.data()?.memberIds?.includes(user.uid)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) }
  }
  return { workspace: snap.data(), user }
}

async function payload(workspaceId: string, workspace: any, isAdmin: boolean) {
  return {
    websites: await getWebsites(workspaceId, workspace, isAdmin),
    connections: await listConnections(workspaceId),
    canConnect: encryptionReady(),
  }
}

export async function GET(request: Request) {
  const workspaceId = new URL(request.url).searchParams.get("workspaceId")
  const { workspace, user, error } = await memberWorkspace(request, workspaceId)
  if (error) return error
  return NextResponse.json(await payload(workspaceId!, workspace, user!.isAdmin))
}

/** Turns one of the built-in sites on or off. Owner account only. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const { workspace, user, error } = await memberWorkspace(request, body.workspaceId ?? null)
  if (error) return error
  if (!user!.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  if (!SITE_IDS.includes(body.site) || typeof body.connected !== "boolean") {
    return NextResponse.json({ error: "site and connected are required" }, { status: 400 })
  }
  try {
    await setSiteConnected(body.workspaceId, body.site as SiteId, body.connected)
    const fresh = (await adminDb.collection("workspaces").doc(body.workspaceId).get()).data()
    return NextResponse.json(await payload(body.workspaceId, fresh || workspace, true))
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 409 })
  }
}
