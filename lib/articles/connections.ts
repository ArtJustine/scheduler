import { adminDb } from "@/lib/firebase-admin"
import { decryptSecret, encryptSecret, encryptionReady } from "@/lib/crypto"
import { PLATFORM_LABEL, cleanShopifyDomain, verifyShopify, verifyWordPress, type Platform, type ShopifySecret, type WordPressSecret } from "./platforms"

/**
 * A website a user connected themselves (WordPress or Shopify). Lives in the siteConnections collection,
 * which only the server reads. Passwords and tokens are encrypted and never sent to the browser.
 */

const COL = "siteConnections"
const MAX_PER_WORKSPACE = 10

export type ConnectionDoc = {
  workspaceId: string
  userId: string
  platform: Platform
  name: string
  url: string
  secret: string // encrypted JSON
  meta: { blogId?: string; blogTitle?: string; username?: string }
  createdAt: string
}

export type ConnectionInput =
  | { platform: "wordpress"; url: string; username: string; appPassword: string }
  | { platform: "shopify"; storeDomain: string; accessToken: string }

export async function createConnection(workspaceId: string, uid: string, input: ConnectionInput) {
  if (!encryptionReady()) throw new Error("Website connections are not switched on yet. Ask Art to add the encryption key in Vercel.")

  const existing = await adminDb.collection(COL).where("workspaceId", "==", workspaceId).get()
  if (existing.size >= MAX_PER_WORKSPACE) throw new Error(`You can connect up to ${MAX_PER_WORKSPACE} websites per workspace.`)

  let doc: Omit<ConnectionDoc, "createdAt">
  if (input.platform === "wordpress") {
    if (!input.username?.trim() || !input.appPassword?.trim()) throw new Error("Username and application password are required.")
    const secret: WordPressSecret = { username: input.username.trim(), password: input.appPassword.trim() }
    const v = await verifyWordPress(input.url, secret)
    doc = { workspaceId, userId: uid, platform: "wordpress", name: v.name, url: v.origin, secret: encryptSecret(JSON.stringify(secret)), meta: { username: secret.username } }
  } else {
    if (!input.accessToken?.trim()) throw new Error("The Admin API access token is required.")
    const secret: ShopifySecret = { token: input.accessToken.trim() }
    const v = await verifyShopify(input.storeDomain, secret)
    doc = { workspaceId, userId: uid, platform: "shopify", name: v.name, url: `https://${v.domain}`, secret: encryptSecret(JSON.stringify(secret)), meta: { blogId: v.blog.id, blogTitle: v.blog.title } }
  }

  if (existing.docs.some((d) => d.data().url === doc.url)) throw new Error(`${doc.url.replace("https://", "")} is already connected to this workspace.`)
  const ref = await adminDb.collection(COL).add({ ...doc, createdAt: new Date().toISOString() })
  return ref.id
}

export async function listConnections(workspaceId: string) {
  const [conns, arts] = await Promise.all([
    adminDb.collection(COL).where("workspaceId", "==", workspaceId).get(),
    adminDb.collection("articles").where("workspaceId", "==", workspaceId).get(),
  ])
  const articles = arts.docs.map((d) => ({ id: d.id, ...(d.data() as any) })).filter((a) => a.connectionId)
  return conns.docs
    .map((d) => {
      const c = d.data() as ConnectionDoc
      const mine = articles.filter((a) => a.connectionId === d.id).sort((a, b) => (a.scheduledFor < b.scheduledFor ? 1 : -1))
      return {
        id: d.id,
        platform: c.platform,
        platformLabel: PLATFORM_LABEL[c.platform],
        name: c.name,
        url: c.url,
        detail: c.platform === "shopify" ? `Blog: ${c.meta?.blogTitle || "default"}` : `User: ${c.meta?.username || ""}`,
        connectedAt: c.createdAt,
        scheduledCount: mine.filter((a) => a.status === "scheduled").length,
        recent: mine.slice(0, 3).map((a) => ({ id: a.id, title: a.title, status: a.status, scheduledFor: a.scheduledFor, liveUrl: a.liveUrl || null, error: a.error || null })),
      }
    })
    .sort((a, b) => a.connectedAt.localeCompare(b.connectedAt))
}

export async function getConnectionForWorkspace(workspaceId: string, id: string) {
  const snap = await adminDb.collection(COL).doc(id).get()
  const c = snap.data() as ConnectionDoc | undefined
  if (!snap.exists || !c || c.workspaceId !== workspaceId) return null
  return { id: snap.id, ...c }
}

/** Server only. Returns the decrypted login for publishing. */
export async function loadConnectionSecret(id: string) {
  const snap = await adminDb.collection(COL).doc(id).get()
  const c = snap.data() as ConnectionDoc | undefined
  if (!snap.exists || !c) throw new Error("This website connection was removed.")
  return { conn: { id: snap.id, ...c }, secret: JSON.parse(decryptSecret(c.secret)) as WordPressSecret & ShopifySecret }
}

export async function deleteConnection(workspaceId: string, id: string) {
  const conn = await getConnectionForWorkspace(workspaceId, id)
  if (!conn) throw new Error("Website not found.")
  const pending = await adminDb.collection("articles").where("workspaceId", "==", workspaceId).get()
  const count = pending.docs.filter((d) => d.data().connectionId === id && d.data().status === "scheduled").length
  if (count) throw new Error(`${count} article${count === 1 ? " is" : "s are"} still scheduled for this site. Delete them or let them publish first.`)
  await adminDb.collection(COL).doc(id).delete()
}

export { cleanShopifyDomain }
