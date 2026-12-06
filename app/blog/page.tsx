import type { Metadata } from "next"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { BlogIndex, type BlogCardData } from "@/components/blog/blog-index"
import { formatArticleDate, getAllArticles } from "@/lib/blog"

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Guides, platform updates and strategy breakdowns for creators, from the people building Chiyu Social.",
  alternates: { canonical: "https://chiyusocial.com/blog" },
}

export default function BlogPage() {
  const cards: BlogCardData[] = getAllArticles().map((a) => ({
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    dateLabel: formatArticleDate(a.datePublished, "short"),
    tags: a.tags || [],
    imageSrc: a.image?.src,
    imageAlt: a.image?.alt,
  }))

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <SiteHeader />

      <main className="flex-1 pt-32 pb-20 relative">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] -z-10" />

        <div className="container px-6">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight mb-8 text-foreground leading-[0.9]">
              Insights for the <br />
              <span className="text-primary italic">Vertical Era.</span>
            </h1>
            <p className="text-xl text-slate-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
              Master your distribution with expert guides, platform updates, and strategy breakdowns from the creators
              of Chiyu.
            </p>
          </div>

          <BlogIndex cards={cards} />
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
