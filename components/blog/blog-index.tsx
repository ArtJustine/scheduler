"use client"

import { useState } from "react"
import Link from "next/link"
import { Search, Calendar, ArrowRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export type BlogCardData = {
  slug: string
  title: string
  excerpt: string
  dateLabel: string
  tags: string[]
  imageSrc?: string
  imageAlt?: string
}

export function BlogIndex({ cards }: { cards: BlogCardData[] }) {
  const [q, setQ] = useState("")
  const needle = q.trim().toLowerCase()
  const filtered = needle
    ? cards.filter((c) => c.title.toLowerCase().includes(needle) || c.excerpt.toLowerCase().includes(needle))
    : cards

  return (
    <>
      <div className="max-w-2xl mx-auto mb-16">
        <div className="relative flex items-center bg-card rounded-2xl border border-border shadow-soft p-2">
          <Search className="ml-4 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search the archive..."
            aria-label="Search articles"
            className="border-none focus-visible:ring-0 text-lg bg-transparent py-6"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        {filtered.length === 0 ? (
          <div className="text-center py-20 border rounded-3xl bg-muted/20">
            <p className="text-xl text-muted-foreground">No articles found matching your search.</p>
            <button onClick={() => setQ("")} className="mt-4 text-primary font-semibold hover:underline">
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <Link key={c.slug} href={`/blog/${c.slug}`}>
                <Card className="h-full border-none bg-muted/30 hover:bg-muted/50 transition-all duration-300 hover:-translate-y-2 overflow-hidden group rounded-3xl">
                  {c.imageSrc && (
                    <div className="aspect-[16/10] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.imageSrc}
                        alt={c.imageAlt || c.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <CardContent className="p-8">
                    {c.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {c.tags.map((t) => (
                          <span key={t} className="text-[10px] font-bold uppercase tracking-wider text-primary">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                    <h2 className="text-2xl font-bold mb-4 group-hover:text-primary transition-colors line-clamp-3 leading-tight">
                      {c.title}
                    </h2>
                    <p className="text-muted-foreground mb-6 line-clamp-3 text-sm leading-relaxed">{c.excerpt}</p>
                    <div className="pt-6 border-t border-muted-foreground/10 flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1.5" />
                        {c.dateLabel}
                      </span>
                      <div className="flex items-center font-bold text-primary group-hover:translate-x-1 transition-transform">
                        Read More <ArrowRight className="h-3 w-3 ml-1" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
