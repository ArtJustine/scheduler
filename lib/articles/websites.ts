import { FieldValue } from "firebase-admin/firestore"
import { adminDb } from "@/lib/firebase-admin"
import { SITES, SITE_IDS, type SiteId } from "./sites"

/** Which websites a workspace has connected. Stored on the workspace doc as websites.<siteId>. */

export const isSiteConnected = (workspace: any, site: SiteId) => !!workspace?.websites?.[site]

/** The four built-in sites (GitHub repos) belong to the owner's account. Everyone else connects their own. */
export async function isAdminUid(uid: string) {
  return (await adminDb.collection("admins").doc(uid).get()).exists
}

export async function getWebsites(workspaceId: string, workspace: any, isAdmin = false) {
  if (!isAdmin) return []
  const snap = await adminDb.collection("articles").where("workspaceId", "==", workspaceId).get()
  const articles = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))

  return SITE_IDS.map((id) => {
    const site = SITES[id]
    const mine = articles
      .filter((a) => a.site === id)
      .sort((a, b) => (a.scheduledFor < b.scheduledFor ? 1 : -1))
    return {
      id,
      name: site.name,
      url: site.baseUrl,
      connected: isSiteConnected(workspace, id),
      connectedAt: workspace?.websites?.[id]?.connectedAt || null,
      // false until GITHUB_PUBLISH_TOKEN is set in Vercel
      canPublish: !!process.env.GITHUB_PUBLISH_TOKEN,
      scheduledCount: mine.filter((a) => a.status === "scheduled").length,
      recent: mine.slice(0, 3).map((a) => ({
        id: a.id,
        title: a.title,
        status: a.status,
        scheduledFor: a.scheduledFor,
        liveUrl: a.liveUrl || null,
        error: a.error || null,
      })),
    }
  })
}

export async function setSiteConnected(workspaceId: string, site: SiteId, connected: boolean) {
  if (!connected) {
    const pending = await adminDb.collection("articles").where("workspaceId", "==", workspaceId).get()
    const count = pending.docs.filter((d) => d.data().site === site && d.data().status === "scheduled").length
    if (count) throw new Error(`${count} article${count === 1 ? " is" : "s are"} still scheduled for this site. Delete them or let them publish first.`)
  }
  await adminDb
    .collection("workspaces")
    .doc(workspaceId)
    .update({
      [`websites.${site}`]: connected ? { connectedAt: new Date().toISOString() } : FieldValue.delete(),
      updatedAt: new Date().toISOString(),
    })
}
