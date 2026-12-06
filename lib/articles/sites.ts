/**
 * Sites Chiyu can publish articles to. Each site keeps its articles as one array in one file,
 * so publishing means adding an entry at the top of that array and committing it.
 * Add a site here only after checking how its article file is shaped.
 */

export type SiteId = "artgonzales-dev" | "fewmacslatr" | "fyxx" | "smarterhomeph"

export type SiteConfig = {
  id: SiteId
  name: string
  repo: string // owner/name
  branch: string
  file: string
  // The exact line that opens the array. New entries go right after it (newest first).
  anchor: string
  baseUrl: string
  // Where the article lives once deployed
  articlePath: (a: { slug: string; category?: string }) => string
}

export const FEWMACSLATR_CATEGORIES = [
  "news", "deals", "mac", "ipad", "iphone", "watch", "vision", "airpods", "home", "entertainment", "accessories", "software",
] as const

export const SITES: Record<SiteId, SiteConfig> = {
  "artgonzales-dev": {
    id: "artgonzales-dev",
    name: "artgonzales.dev",
    repo: "ArtJustine/interactive-portfolio",
    branch: "main",
    file: "lib/posts.ts",
    anchor: "export const POSTS: Post[] = [",
    baseUrl: "https://artgonzales.dev",
    articlePath: ({ slug }) => `/blog/${slug}`,
  },
  fewmacslatr: {
    id: "fewmacslatr",
    name: "Few Macs Latr",
    repo: "ArtJustine/fewmacslatr",
    branch: "main",
    file: "content/articles.ts",
    anchor: "export const ARTICLES: Article[] = [",
    baseUrl: "https://fewmacslatr.com",
    articlePath: ({ slug, category }) => `/${category}/${slug}`,
  },
  fyxx: {
    id: "fyxx",
    name: "Fyxx",
    repo: "ArtJustine/revit",
    branch: "main",
    file: "content/posts.ts",
    anchor: "export const POSTS: Post[] = [",
    baseUrl: "https://fyxx.app",
    articlePath: ({ slug }) => `/blog/${slug}`,
  },
  smarterhomeph: {
    id: "smarterhomeph",
    name: "Smarter Home PH",
    repo: "ArtJustine/smarterhomeph",
    branch: "main",
    file: "content/chiyu-posts.ts",
    anchor: "export const CHIYU_POSTS: ChiyuPost[] = [",
    baseUrl: "https://smarterhomephilippines.com",
    articlePath: ({ slug }) => `/blog/${slug}`,
  },
}

// Smarter Home PH shows this when an article has no image of its own
export const SMARTERHOME_DEFAULT_IMAGE = "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1200&auto=format&fit=crop"

// Fyxx loads images through next/image, which only allows this host
export const FYXX_IMAGE_HOST = "images.unsplash.com"
export const FYXX_DEFAULT_IMAGE = "https://images.unsplash.com/photo-1613839397604-65fffe7fc3d4?auto=format&fit=crop&w=1600&q=80"

export const SITE_IDS = Object.keys(SITES) as SiteId[]
