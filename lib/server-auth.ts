import { adminAuth, adminDb } from "@/lib/firebase-admin"

export type AuthedUser = { uid: string; isAdmin: boolean }

/** Verifies the Firebase ID token sent as "Authorization: Bearer <token>". */
export async function getAuthedUser(request: Request): Promise<AuthedUser | null> {
  const header = request.headers.get("authorization")
  if (!header?.startsWith("Bearer ")) return null

  try {
    const decoded = await adminAuth.verifyIdToken(header.slice(7))
    const adminDoc = await adminDb.collection("admins").doc(decoded.uid).get()
    return { uid: decoded.uid, isAdmin: adminDoc.exists }
  } catch {
    return null
  }
}

export async function isWorkspaceMember(workspaceId: string, uid: string) {
  const snap = await adminDb.collection("workspaces").doc(workspaceId).get()
  return !!snap.data()?.memberIds?.includes(uid)
}
