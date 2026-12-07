import { adminDb } from "@/lib/firebase-admin"
import { SITES, type SiteId } from "./sites"
import { readFile, writeFile } from "./github"
import { insertEntry, renderEntry } from "./render"
import { loadConnectionSecret } from "./connections"
import { publishShopify, publishWordPress } from "./platforms"

const manilaDate = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Manila" })

/** Commits one scheduled article to its site repo. Claims it first so two cron runs never double publish. */
export async function publishArticle(id: string) {
  const ref = adminDb.collection("articles").doc(id)

  const claimed = await adminDb.runTransaction(async (tx) => {
    const snap = await tx.get(ref)
    if (!snap.exists || snap.data()?.status !== "scheduled") return null
    tx.update(ref, { status: "publishing", updatedAt: new Date().toISOString() })
    return snap.data()!
  })
  if (!claimed) return

  try {
    // Sites a user connected themselves (WordPress, Shopify) publish through their API
    if (claimed.connectionId) {
      const { conn, secret } = await loadConnectionSecret(claimed.connectionId)
      const input = { ...(claimed as any), category: claimed.category || null }
      const out =
        conn.platform === "wordpress"
          ? await publishWordPress(conn.url, secret, input)
          : await publishShopify(new URL(conn.url).hostname, secret, conn.meta.blogId!, input)
      await ref.update({
        status: "published",
        publishedAt: new Date().toISOString(),
        liveUrl: out.liveUrl,
        remoteId: out.remoteId,
        error: null,
        updatedAt: new Date().toISOString(),
      })
      return
    }

    const site = SITES[claimed.site as SiteId]
    if (!site) throw new Error(`Unknown site: ${claimed.site}`)

    const entry = renderEntry(site.id, { ...(claimed as any), publishDate: manilaDate(new Date()) })

    // One retry if someone pushed to the site between our read and write
    let commitUrl: string | undefined
    for (let attempt = 0; attempt < 2 && !commitUrl; attempt++) {
      const file = await readFile(site.repo, site.file, site.branch)
      const next = insertEntry(file.content, site.anchor, claimed.slug, entry)
      const result = await writeFile(site.repo, site.file, site.branch, next, file.sha, `Publish article: ${claimed.title}\n\nScheduled with Chiyu Social`)
      if (!result.conflict) commitUrl = result.commitUrl
    }
    if (!commitUrl) throw new Error("The site repo kept changing. Try again.")

    await ref.update({
      status: "published",
      publishedAt: new Date().toISOString(),
      commitUrl,
      liveUrl: site.baseUrl + site.articlePath(claimed as any),
      error: null,
      updatedAt: new Date().toISOString(),
    })
  } catch (e: any) {
    console.error(`publishArticle ${id} failed:`, e?.message)
    await ref.update({ status: "failed", error: e?.message || "Publishing failed", updatedAt: new Date().toISOString() })
  }
}

export async function checkScheduledArticles() {
  const snap = await adminDb.collection("articles").where("status", "==", "scheduled").get()
  const now = new Date().toISOString()
  const due = snap.docs.filter((d) => d.data().scheduledFor <= now)
  // One at a time: they may write to the same file
  for (const d of due) await publishArticle(d.id)

  // An interrupted run leaves "publishing" behind. Mark it failed after an hour so it isn't lost.
  const cutoff = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  const stuck = await adminDb.collection("articles").where("status", "==", "publishing").get()
  await Promise.all(
    stuck.docs
      .filter((d) => (d.data().updatedAt || "") < cutoff)
      .map((d) => d.ref.update({ status: "failed", error: "Publishing did not finish. Check the site repo before retrying." }))
  )
}
