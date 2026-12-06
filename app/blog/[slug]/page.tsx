import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Calendar } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BlogMarkdown } from "@/components/blog/blog-markdown"
import { ShareButton } from "@/components/blog/share-button"
import { buildBlogJsonLd, articleImage, articleUrl } from "@/lib/blog-seo"
import { formatArticleDate, getAllArticles, getArticleBySlug } from "@/lib/blog"

// Posts live in content/blog. Anything not in that list is a 404.
export const dynamicParams = false

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return getAllArticles().map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const article = getArticleBySlug(slug)
  if (!article) return {}

  const url = articleUrl(article)
  const image = articleImage(article)
  const title = article.metaTitle || article.title

  return {
    title,
    description: article.description,
    keywords: article.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: "Chiyu",
      title,
      description: article.description,
      images: image ? [{ url: image }] : undefined,
      publishedTime: article.datePublished,
      modifiedTime: article.dateModified || article.datePublished,
      authors: [article.author],
      tags: article.tags,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description: article.description,
      images: image ? [image] : undefined,
    },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const article = getArticleBySlug(slug)
  if (!article) notFound()

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <script
        type="application/ld+json"
        // "<" is escaped so article text can never close the script tag
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildBlogJsonLd(article)).replace(/</g, "\\u003c"),
        }}
      />
      <SiteHeader />
      <main className="flex-1">
        <article className="flex-1 pt-32 pb-20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -z-10" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px] -z-10" />

          <div className="container px-6 max-w-4xl mx-auto">
            <div className="mb-12">
              <Link href="/blog">
                <Button
                  variant="ghost"
                  className="group text-muted-foreground hover:text-primary transition-colors pl-0 hover:bg-transparent"
                >
                  <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                  Back to Insights
                </Button>
              </Link>
            </div>

            <header className="mb-16">
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-8 leading-[1.1] text-slate-900 dark:text-white">
                {article.title}
              </h1>

              <div className="flex flex-wrap items-center gap-8 text-muted-foreground border-y border-border/50 py-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center mr-4 shadow-lg">
                    <span className="text-base font-bold text-white">{article.author.charAt(0).toUpperCase()}</span>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white">{article.author}</div>
                </div>

                <div className="flex items-center bg-muted/50 px-4 py-2 rounded-full border border-border/50">
                  <span className="flex items-center text-sm font-medium">
                    <Calendar className="h-4 w-4 mr-2 text-primary" />
                    <time dateTime={article.datePublished}>{formatArticleDate(article.datePublished)}</time>
                  </span>
                </div>
              </div>
            </header>

            {article.image && (
              <div className="mb-16 rounded-[2rem] overflow-hidden shadow-2xl shadow-primary/10 border border-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={article.image.src}
                  alt={article.image.alt}
                  width={article.image.width}
                  height={article.image.height}
                  className="w-full h-auto"
                />
              </div>
            )}

            <BlogMarkdown source={article.body} />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pt-12 mt-16 border-t border-border/50">
              <div className="flex flex-wrap gap-2">
                {(article.tags || []).map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="px-4 py-1.5 rounded-full border-border text-sm font-medium"
                  >
                    #{tag}
                  </Badge>
                ))}
              </div>
              <ShareButton title={article.title} text={article.description} />
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  )
}
