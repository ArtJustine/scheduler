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
}

const q = (s: string) => JSON.stringify(s)

// Body goes in a template literal like the existing articles do
const tpl = (s: string) => "`" + s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${") + "`"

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
