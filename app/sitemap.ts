import type { MetadataRoute } from "next"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/features", "/about", "/blog", "/waitlist", "/privacy", "/terms"].map((path) => ({
    url: `https://chiyusocial.com${path}`,
  }))
}
