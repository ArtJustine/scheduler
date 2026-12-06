import { adminDb } from "@/lib/firebase-admin"

/** Picks the workspace to use: the one asked for, else the user's active one, else their first. Members only. */
export async function resolveWorkspace(uid: string, workspaceId?: string) {
  if (workspaceId) {
    const snap = await adminDb.collection("workspaces").doc(workspaceId).get()
    const data = snap.data()
    if (!snap.exists || !data?.memberIds?.includes(uid)) throw new Error("Workspace not found")
    return { id: snap.id, ...data } as any
  }

  const activeId = (await adminDb.collection("users").doc(uid).get()).data()?.activeWorkspaceId
  if (activeId) {
    const snap = await adminDb.collection("workspaces").doc(activeId).get()
    if (snap.exists && snap.data()?.memberIds?.includes(uid)) return { id: snap.id, ...snap.data() } as any
  }

  const list = await adminDb.collection("workspaces").where("memberIds", "array-contains", uid).limit(1).get()
  if (list.empty) throw new Error("No workspace found. Open Chiyu once to create one.")
  return { id: list.docs[0].id, ...list.docs[0].data() } as any
}
