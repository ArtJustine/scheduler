import { NextRequest, NextResponse } from "next/server"
import { getAuthedUser, isWorkspaceMember } from "@/lib/server-auth"
import { syncWorkspaceAccounts } from "@/lib/account-sync"

export const dynamic = "force-dynamic"
export const maxDuration = 60

export async function POST(request: NextRequest) {
  const user = await getAuthedUser(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { workspaceId, force } = await request.json().catch(() => ({}))
  if (typeof workspaceId !== "string" || !workspaceId) {
    return NextResponse.json({ error: "workspaceId is required" }, { status: 400 })
  }
  if (!(await isWorkspaceMember(workspaceId, user.uid))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    return NextResponse.json(await syncWorkspaceAccounts(workspaceId, force === true))
  } catch (error: any) {
    console.error("Account sync route error:", error?.message)
    return NextResponse.json({ error: "Sync failed" }, { status: 500 })
  }
}
