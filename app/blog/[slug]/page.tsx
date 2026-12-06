import type { Metadata } from "next"
import BlogPostPageClient from "@/components/blog/blog-post-page-client"
import { getPublishedPostBySlug } from "@/lib/blog-server"
import { buildBlogJsonLd, postImage, postUrl } from "@/lib/blog-seo"

// Re-check Firestore at most every 5 minutes so CMS edits show up in the page HTML
export const revalidate = 300

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPublishedPostBySlug(slug)

  // If the server fetch fails, fall back to the site defaults. The client page still loads the post.
  if (!post) return {}

  const url = postUrl(post)
  const image = postImage(post)
  const title = post.seo?.ogTitle || post.title
  const description = post.metaDescription || post.excerpt

  return {
    title,
    description,
    keywords: post.seo?.keywords?.length ? post.seo.keywords : undefined,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: "Chiyu",
      title,
      description: post.seo?.ogDescription || description,
      images: image ? [{ url: image }] : undefined,
      publishedTime: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
      modifiedTime: post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined,
      authors: post.author?.name ? [post.author.name] : undefined,
      tags: post.tags?.length ? post.tags : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description: post.seo?.ogDescription || description,
      images: image ? [image] : undefined,
    },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPublishedPostBySlug(slug)

  return (
    <>
      {post && (
        <script
          type="application/ld+json"
          // "<" is escaped so post text can never close the script tag
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildBlogJsonLd(post)).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <BlogPostPageClient slug={slug} initialPost={post} />
    </>
  )
}
