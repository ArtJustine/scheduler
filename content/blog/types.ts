export interface BlogArticle {
  slug: string
  title: string
  // Meta description. Keep under 160 characters.
  description: string
  // Short summary shown on cards
  excerpt: string
  author: string
  // ISO dates (YYYY-MM-DD)
  datePublished: string
  dateModified?: string
  // Optional title tag when it should be shorter than the H1
  metaTitle?: string
  // First one is the primary keyword
  keywords: string[]
  tags?: string[]
  // Optional primary image. File lives in /public/images/blog.
  image?: {
    src: string
    alt: string
    width: number
    height: number
  }
  // Markdown-lite: ## h2, ### h3, - lists, 1. lists, > quote, | tables, **bold**, *italic*, `code`, [text](url)
  // Do not put the title in the body as an H1. The page already shows it.
  body: string
}
