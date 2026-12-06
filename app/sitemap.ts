import type { MetadataRoute } from "next"
import { getPublishedPosts } from "@/lib/blog-server"
import { toValidDate } from "@/lib/blog-seo"

// Rebuilt at most once an hour
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = ["", "/features", "/about", "/blog", "/waitlist", "/privacy", "/terms"].map(
    (path) => ({
      url: `https://chiyusocial.com${path}`,
    })
  )

  // If Firestore can't be reached this returns an empty list and the sitemap still serves the static pages
  const posts = await getPublishedPosts()
  const postPages: MetadataRoute.Sitemap = posts
    .filter((post) => post.slug)
    .map((post) => {
      return {
        url: `https://chiyusocial.com/blog/${post.slug}`,
        lastModified: toValidDate(post.updatedAt) || toValidDate(post.publishedAt),
      }
    })

  return [...pages, ...postPages]
}
