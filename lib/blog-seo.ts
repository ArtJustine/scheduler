import type { BlogArticle } from "@/content/blog/types"

export const SITE_URL = "https://chiyusocial.com"

export function articleUrl(article: Pick<BlogArticle, "slug">): string {
  return `${SITE_URL}/blog/${article.slug}`
}

export function articleImage(article: Pick<BlogArticle, "image">): string | undefined {
  const src = article.image?.src
  if (!src) return undefined
  if (/^https?:\/\//i.test(src)) return src
  return `${SITE_URL}${src.startsWith("/") ? "" : "/"}${src}`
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

export function buildBlogJsonLd(article: BlogArticle) {
  const url = articleUrl(article)
  const image = articleImage(article)

  const node: Record<string, unknown> = {
    "@type": "Article",
    headline: article.title,
    description: article.description,
    author: { "@type": "Person", name: article.author },
    publisher: {
      "@type": "Organization",
      name: "Chiyu",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo-light.png` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: article.datePublished,
    dateModified: article.dateModified || article.datePublished,
  }
  if (image) node.image = image
  if (article.keywords?.length) node.keywords = article.keywords.join(", ")

  const graph: Record<string, unknown>[] = [node]

  const faq = extractFaq(article.body)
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
