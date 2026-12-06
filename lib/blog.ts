import { blogArticles } from "@/content/blog"
import type { BlogArticle } from "@/content/blog/types"

export type { BlogArticle }

// Newest first. Ties keep the order of the list in content/blog/index.ts.
export function getAllArticles(): BlogArticle[] {
  return [...blogArticles].sort((a, b) => (a.datePublished < b.datePublished ? 1 : a.datePublished > b.datePublished ? -1 : 0))
}

export function getArticleBySlug(slug: string): BlogArticle | undefined {
  return blogArticles.find((a) => a.slug === slug)
}

// "2026-03-26" -> "March 26, 2026". Parsed as UTC so the day never shifts.
export function formatArticleDate(date: string, month: "long" | "short" = "long"): string {
  const d = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return date
  return d.toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month, day: "numeric" })
}
