import type { BlogPost } from "@/types/blog"

export const SITE_URL = "https://chiyusocial.com"

// Returns a valid Date or undefined, so a bad or missing timestamp never throws
export function toValidDate(value: unknown): Date | undefined {
  if (!value) return undefined
  const d = new Date(value as string | number | Date)
  return Number.isNaN(d.getTime()) ? undefined : d
}

export function postUrl(post: Pick<BlogPost, "slug" | "seo">): string {
  return post.seo?.canonicalUrl || `${SITE_URL}/blog/${post.slug}`
}

function absolute(url?: string | null): string | undefined {
  if (!url) return undefined
  if (/^https?:\/\//i.test(url)) return url
  return `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`
}

export function postImage(post: Pick<BlogPost, "featuredImage" | "seo">): string | undefined {
  return absolute(post.seo?.ogImage || post.featuredImage)
}

function stripMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]*)\]\(([^)]*)\)/g, "$1")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
}

// Reads a "## FAQ" section written as "### Question" followed by an answer paragraph.
// Only the first paragraph after each question is used as the answer.
export function extractFaq(content: string): { question: string; answer: string }[] {
  const lines = content.split("\n")
  const start = lines.findIndex((l) => /^##\s+(FAQ|Frequently Asked Questions)\b/i.test(l.trim()))
  if (start === -1) return []

  const items: { question: string; answer: string }[] = []
  let current: { question: string; answer: string; done: boolean } | null = null

  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (/^##\s/.test(line)) break // next H2 ends the FAQ section
    const q = line.match(/^###\s+(.*)$/)
    if (q) {
      if (current) items.push({ question: current.question, answer: current.answer })
      current = { question: stripMarkdown(q[1]), answer: "", done: false }
      continue
    }
    if (!current || current.done) continue
    if (line === "") {
      if (current.answer) current.done = true
      continue
    }
    current.answer += (current.answer ? " " : "") + stripMarkdown(line)
  }
  if (current) items.push({ question: current.question, answer: current.answer })

  return items.filter((i) => i.question && i.answer)
}

export function buildBlogJsonLd(post: BlogPost) {
  const url = postUrl(post)
  const image = postImage(post)

  const article: Record<string, unknown> = {
    "@type": "Article",
    headline: post.title,
    description: post.metaDescription,
    author: { "@type": "Person", name: post.author?.name || "Chiyu" },
    publisher: {
      "@type": "Organization",
      name: "Chiyu",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo-light.png` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  }
  if (image) article.image = image
  const published = toValidDate(post.publishedAt)
  const modified = toValidDate(post.updatedAt)
  if (published) article.datePublished = published.toISOString()
  if (modified) article.dateModified = modified.toISOString()
  if (post.seo?.keywords?.length) article.keywords = post.seo.keywords.join(", ")

  const graph: Record<string, unknown>[] = [article]

  const faq = extractFaq(post.content || "")
  if (faq.length >= 2) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    })
  }

  return { "@context": "https://schema.org", "@graph": graph }
}
