import type { SiteId } from "./sites"

export type ArticleInput = {
  slug: string
  title: string
  description: string
  excerpt?: string
  body: string
  keywords: string[]
  author: string
  category?: string
  type?: "News" | "Explainer"
  publishDate: string // YYYY-MM-DD
  image?: string
}

const q = (s: string) => JSON.stringify(s)

// Body goes in a template literal like the existing articles do
const tpl = (s: string) => "`" + s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${") + "`"

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

function inline(s: string): string {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, '<a href="$2">$1</a>')
}

/** Turns the markdown-lite body (## headings, lists, **bold**, [links](url)) into the HTML Fyxx stores. */
export function markdownToHtml(md: string): string {
  const out: string[] = []
  let list: "ul" | "ol" | null = null
  let para: string[] = []
  const flushPara = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = [] } }
  const closeList = () => { if (list) { out.push(`</${list}>`); list = null } }
  for (const raw of md.replace(/\r/g, "").split("\n")) {
    const line = raw.trim()
    let m
    if (!line) { flushPara(); closeList(); continue }
    if ((m = line.match(/^(#{2,3})\s+(.+)$/))) { flushPara(); closeList(); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); continue }
    if ((m = line.match(/^[-*]\s+(.+)$/))) { flushPara(); if (list !== "ul") { closeList(); out.push("<ul>"); list = "ul" } out.push(`<li>${inline(m[1])}</li>`); continue }
    if ((m = line.match(/^\d+[.)]\s+(.+)$/))) { flushPara(); if (list !== "ol") { closeList(); out.push("<ol>"); list = "ol" } out.push(`<li>${inline(m[1])}</li>`); continue }
    closeList()
    para.push(line)
  }
  flushPara(); closeList()
  return out.join("\n")
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const longDate = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}, ${y}` }
const readTime = (text: string) => `${Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200))} min read`

/** Builds the TypeScript object for one article, matching how each site writes its own entries. */
export function renderEntry(site: SiteId, a: ArticleInput): string {
  if (site === "artgonzales-dev") {
    return [
      "  {",
      `    slug: ${q(a.slug)},`,
      `    title: ${q(a.title)},`,
      `    description: ${q(a.description)},`,
      `    date: ${q(a.publishDate)},`,
      `    body: ${tpl(a.body)},`,
      "  },",
    ].join("\n")
  }

  if (site === "fyxx") {
    return [
      "  {",
      `    slug: ${q(a.slug)},`,
      `    title: ${q(a.title)},`,
      `    excerpt: ${q(a.excerpt || a.description)},`,
      `    author: ${q(a.author)},`,
      `    authorRole: "Founder of Fyxx",`,
      `    bio: BIO,`,
      `    date: ${q(longDate(a.publishDate))},`,
      `    readTime: ${q(readTime(a.body))},`,
      `    category: ${q(a.category || "Home Improvement")},`,
      `    image: ${q(a.image || "")},`,
      `    content: ${tpl(markdownToHtml(a.body))},`,
      "  },",
    ].join("\n")
  }

  if (site === "smarterhomeph") {
    return [
      "  {",
      `    slug: ${q(a.slug)},`,
      `    title: ${q(a.title)},`,
      `    description: ${q(a.description)},`,
      `    excerpt: ${q(a.excerpt || a.description)},`,
      `    author: ${q(a.author)},`,
      `    date: ${q(longDate(a.publishDate))},`,
      `    isoDate: ${q(a.publishDate)},`,
      `    category: ${q(a.category || "Smart Home")},`,
      `    readTime: ${q(readTime(a.body))},`,
      `    image: ${q(a.image || "")},`,
      `    content: ${tpl(markdownToHtml(a.body))},`,
      "  },",
    ].join("\n")
  }

  return [
    "  {",
    `    slug: ${q(a.slug)},`,
    `    title: ${q(a.title)},`,
    `    description: ${q(a.description)},`,
    `    excerpt: ${q(a.excerpt || a.description)},`,
    `    category: ${q(a.category!)},`,
    `    type: ${q(a.type || "Explainer")},`,
    `    author: ${q(a.author)},`,
    `    datePublished: ${q(a.publishDate)},`,
    `    keywords: [${a.keywords.map(q).join(", ")}],`,
    `    body: ${tpl(a.body)},`,
    "  },",
  ].join("\n")
}

/** Puts the entry straight after the array's opening line. Throws if the file isn't what we expect. */
export function insertEntry(source: string, anchor: string, slug: string, entry: string): string {
  const first = source.indexOf(anchor)
  if (first === -1 || source.indexOf(anchor, first + 1) !== -1) {
    throw new Error("Could not find the article list in the site file. The site layout may have changed.")
  }
  if (source.includes(`slug: ${q(slug)}`) || source.includes(`slug: "${slug}"`)) {
    throw new Error(`The site already has an article with the slug "${slug}".`)
  }
  const at = first + anchor.length
  return source.slice(0, at) + "\n" + entry + source.slice(at)
}
