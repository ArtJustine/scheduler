import { safeOrigin, siteFetch } from "./safe-url"
import { markdownToHtml } from "./render"

/** WordPress and Shopify publishing. Each user connects their own site, so nothing here is tied to one repo. */

export type Platform = "wordpress" | "shopify"
export const PLATFORMS: Platform[] = ["wordpress", "shopify"]
export const PLATFORM_LABEL: Record<Platform, string> = { wordpress: "WordPress", shopify: "Shopify" }

const SHOPIFY_API_VERSION = "2026-04"
const SHOPIFY_DOMAIN_RE = /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/

export type WordPressSecret = { username: string; password: string }
export type ShopifySecret = { token: string }

export type PublishInput = {
  title: string
  slug: string
  description: string
  excerpt?: string
  body: string // markdown-lite
  keywords: string[]
  category?: string | null
  author: string
  image?: string | null
}

const basic = (s: WordPressSecret) => "Basic " + Buffer.from(`${s.username}:${s.password.replace(/\s+/g, "")}`).toString("base64")

// ───────────── WordPress ─────────────

export async function verifyWordPress(urlInput: string, secret: WordPressSecret) {
  const origin = await safeOrigin(urlInput)

  const root = await siteFetch(`${origin}/wp-json/`, { headers: { Accept: "application/json" } }).catch((e) => {
    throw new Error(e.message?.startsWith("The site redirects") ? e.message : "Could not reach the WordPress REST API at that address. Check the address, and that /wp-json/ opens in your browser.")
  })
  if (!root.ok) throw new Error(`The site answered ${root.status} at /wp-json/. The REST API may be turned off or blocked by a security plugin.`)
  const info: any = await root.json().catch(() => null)
  if (!info) throw new Error("That address does not look like a WordPress site.")
  if (!info.authentication || !Object.keys(info.authentication).length) {
    throw new Error("Application Passwords are not available on this site. They need https and WordPress 5.6 or newer, and some security plugins turn them off.")
  }

  const me = await siteFetch(`${origin}/wp-json/wp/v2/users/me?context=edit`, { headers: { Authorization: basic(secret), Accept: "application/json" } })
  if (me.status === 401 || me.status === 403) throw new Error("WordPress rejected the username or application password. Make a new application password and try again.")
  if (!me.ok) throw new Error(`WordPress answered ${me.status} when checking the login.`)
  const user: any = await me.json().catch(() => null)
  if (user && user.capabilities && !user.capabilities.publish_posts) {
    throw new Error("That user cannot publish posts. Use an Administrator or Editor account.")
  }
  return { origin, name: (info.name as string) || new URL(origin).hostname }
}

export async function publishWordPress(origin: string, secret: WordPressSecret, a: PublishInput) {
  const headers = { Authorization: basic(secret), Accept: "application/json", "Content-Type": "application/json" }

  // Match the category by name if the site has it. Otherwise post without one.
  let categories: number[] | undefined
  if (a.category) {
    try {
      const r = await siteFetch(`${origin}/wp-json/wp/v2/categories?per_page=20&search=${encodeURIComponent(a.category)}`, { headers })
      const list: any[] = r.ok ? await r.json() : []
      const hit = list.find((c) => String(c.name).toLowerCase() === a.category!.toLowerCase())
      if (hit) categories = [hit.id]
    } catch {}
  }

  const res = await siteFetch(`${origin}/wp-json/wp/v2/posts`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      title: a.title,
      slug: a.slug,
      content: markdownToHtml(a.body),
      excerpt: a.excerpt || a.description,
      status: "publish",
      ...(categories ? { categories } : {}),
    }),
  })
  const data: any = await res.json().catch(() => null)
  if (!res.ok) throw new Error(`WordPress said no (${res.status}): ${data?.message || "unknown error"}`)
  return { liveUrl: (data.link as string) || `${origin}/${a.slug}/`, remoteId: String(data.id) }
}

// ───────────── Shopify ─────────────

async function shopifyGraphql(domain: string, token: string, query: string, variables?: any) {
  const res = await siteFetch(`https://${domain}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
  })
  if (res.status === 401 || res.status === 403) throw new Error("Shopify rejected the access token. Check it, and that the app has the write_content permission.")
  if (res.status === 404) throw new Error("Shopify could not find that store. Use the .myshopify.com address.")
  const data: any = await res.json().catch(() => null)
  if (!res.ok || !data) throw new Error(`Shopify answered ${res.status}.`)
  if (data.errors?.length) {
    const msg = data.errors.map((e: any) => e.message).join("; ")
    throw new Error(/access denied|scope/i.test(msg) ? "The app is missing the read_content and write_content permissions." : `Shopify error: ${msg}`)
  }
  return data.data
}

export const cleanShopifyDomain = (input: string) =>
  input.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "")

export async function verifyShopify(domainInput: string, secret: ShopifySecret) {
  const domain = cleanShopifyDomain(domainInput)
  if (!SHOPIFY_DOMAIN_RE.test(domain)) throw new Error("Use your store's .myshopify.com address, like my-store.myshopify.com.")
  await safeOrigin(`https://${domain}`)
  const data = await shopifyGraphql(domain, secret.token, `{ shop { name } blogs(first: 20) { nodes { id title handle } } }`)
  const blogs: { id: string; title: string; handle: string }[] = data?.blogs?.nodes || []
  if (!blogs.length) throw new Error("This store has no blog yet. Add one in Shopify under Online Store, Blog posts, then connect again.")
  return { domain, name: (data.shop?.name as string) || domain, blog: blogs[0], blogCount: blogs.length }
}

export async function publishShopify(domain: string, secret: ShopifySecret, blogId: string, a: PublishInput) {
  const data = await shopifyGraphql(
    domain,
    secret.token,
    `mutation ($article: ArticleCreateInput!) {
      articleCreate(article: $article) {
        article { id handle blog { handle } }
        userErrors { code field message }
      }
    }`,
    {
      article: {
        blogId,
        title: a.title,
        handle: a.slug,
        author: { name: a.author },
        body: markdownToHtml(a.body),
        summary: `<p>${(a.excerpt || a.description).replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>`,
        isPublished: true,
        tags: a.keywords.slice(0, 10),
        ...(a.image ? { image: { url: a.image, altText: a.title } } : {}),
      },
    }
  )
  const out = data?.articleCreate
  if (out?.userErrors?.length) throw new Error(`Shopify said no: ${out.userErrors.map((e: any) => e.message).join("; ")}`)
  const art = out?.article
  if (!art) throw new Error("Shopify did not return the article.")
  return { liveUrl: `https://${domain}/blogs/${art.blog?.handle}/${art.handle}`, remoteId: String(art.id) }
}
