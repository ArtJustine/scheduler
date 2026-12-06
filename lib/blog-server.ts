// Server-side blog reads for metadata, JSON-LD and the sitemap.
// Published posts are publicly readable in firestore.rules, so no auth is needed.
import { cache } from "react"
import { collection, query, where, getDocs, limit } from "firebase/firestore"
import { getServerDb } from "@/lib/firebase-server"
import type { BlogPost } from "@/types/blog"

const FETCH_TIMEOUT_MS = 5000

function withTimeout<T>(promise: Promise<T>, fallback: T): Promise<T> {
  return new Promise<T>((resolve) => {
    const timer = setTimeout(() => resolve(fallback), FETCH_TIMEOUT_MS)
    promise
      .then((value) => resolve(value))
      .catch((err) => {
        console.error("Blog server fetch failed:", err)
        resolve(fallback)
      })
      .finally(() => clearTimeout(timer))
  })
}

// Firestore Timestamps become ISO strings so the post can be passed to a client component.
// JSON.stringify calls toJSON() on a Timestamp before the replacer sees it, so the original
// value is read from this[key] and the {seconds, nanoseconds} shape is handled as a fallback.
// Dates are read back with new Date(...).
export function serializePost(id: string, data: Record<string, any>): BlogPost {
  const plain = JSON.parse(
    JSON.stringify(data, function (this: any, key: string, value: any) {
      const raw = this?.[key]
      if (raw && typeof raw.toDate === "function") return raw.toDate().toISOString()
      if (
        value &&
        typeof value === "object" &&
        typeof value.seconds === "number" &&
        typeof value.nanoseconds === "number"
      ) {
        return new Date(value.seconds * 1000 + Math.floor(value.nanoseconds / 1e6)).toISOString()
      }
      return value
    })
  )
  return {
    ...plain,
    id,
    categories: plain.categories ?? [],
    tags: plain.tags ?? [],
    views: plain.views ?? 0,
    author: plain.author ?? { id: "", name: "Chiyu", email: "" },
    seo: plain.seo ?? { keywords: [] },
  } as BlogPost
}

async function fetchPostBySlug(slug: string): Promise<BlogPost | null> {
  const db = getServerDb()
  if (!db) return null

  for (const candidate of Array.from(new Set([slug.toLowerCase(), slug]))) {
    const snap = await getDocs(
      query(
        collection(db, "blog_posts"),
        where("slug", "==", candidate),
        where("status", "==", "published"),
        limit(1)
      )
    )
    if (!snap.empty) {
      const docSnap = snap.docs[0]
      return serializePost(docSnap.id, docSnap.data())
    }
  }
  return null
}

export const getPublishedPostBySlug = cache(async (slug: string): Promise<BlogPost | null> => {
  return withTimeout(fetchPostBySlug(slug), null)
})

export async function getPublishedPosts(): Promise<BlogPost[]> {
  return withTimeout(
    (async () => {
      const db = getServerDb()
      if (!db) return []
      const snap = await getDocs(
        query(collection(db, "blog_posts"), where("status", "==", "published"))
      )
      return snap.docs.map((d) => serializePost(d.id, d.data()))
    })(),
    [] as BlogPost[]
  )
}
