import type { MetadataRoute } from "next"
import { getAllArticles } from "@/lib/blog"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = ["", "/features", "/features/schedule-tiktok-reels-shorts", "/about", "/blog", "/waitlist", "/privacy", "/terms"].map(
    (path) => ({
      url: `https://chiyusocial.com${path}`,
    })
  )

  const postPages: MetadataRoute.Sitemap = getAllArticles().map((a) => ({
    url: `https://chiyusocial.com/blog/${a.slug}`,
    lastModified: new Date(`${a.dateModified || a.datePublished}T00:00:00Z`),
  }))

  return [...pages, ...postPages]
}
