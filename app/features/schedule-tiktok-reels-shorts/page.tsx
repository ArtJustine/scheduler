import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Video, Upload, ShieldCheck, Clock, CalendarDays, Smartphone, ChevronDown } from "lucide-react"

const SITE_URL = "https://chiyusocial.com"
const PATH = "/features/schedule-tiktok-reels-shorts"
const URL = `${SITE_URL}${PATH}`
const TITLE = "Schedule TikTok, Reels and Shorts From One Upload | Chiyu"
const DESCRIPTION =
    "Schedule TikTok, Reels and Shorts from one upload. Chiyu checks each platform's rules before you post and publishes on time. Free while in beta."

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: URL },
    openGraph: {
        title: TITLE,
        description: DESCRIPTION,
        url: URL,
        siteName: "Chiyu",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: TITLE,
        description: DESCRIPTION,
    },
}

const platforms = [
    { name: "TikTok", icon: "/tiktok.webp" },
    { name: "Instagram Reels", icon: "/instagram.webp" },
    { name: "YouTube Shorts", icon: "/youtube.webp" },
]

const benefits = [
    {
        icon: Upload,
        title: "Upload once",
        text: "Add your video one time and pick TikTok, Instagram and YouTube. No more exporting and uploading the same clip three times.",
    },
    {
        icon: ShieldCheck,
        title: "Catch problems before you schedule",
        text: "Chiyu checks each platform's rules while you build the post. If one platform won't take it, you see why right away, not after it fails.",
    },
    {
        icon: Clock,
        title: "It posts while you're busy",
        text: "Pick a date and time. Chiyu publishes it for you, even with your laptop closed.",
    },
]

const steps = [
    { n: "1", title: "Connect your accounts", text: "Link TikTok, Instagram and YouTube from the Connections page." },
    { n: "2", title: "Upload your video", text: "Drop in your vertical video. Chiyu picks Reel for Instagram and lets you choose 9:16 for a YouTube Short." },
    { n: "3", title: "Write your captions", text: "Add your caption, YouTube title and TikTok settings like comments, Duet and Stitch." },
    { n: "4", title: "Pick a time", text: "Schedule it, then check how it did on the analytics page." },
]

const specs = [
    {
        name: "TikTok",
        text: "Video posts. You can turn comments, Duet and Stitch on or off for each post.",
    },
    {
        name: "Instagram Reels",
        text: "Videos post as Reels. Instagram allows 3 seconds to 15 minutes and recommends 9:16.",
        source: "https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media",
    },
    {
        name: "YouTube Shorts",
        text: "Square or vertical videos up to 3 minutes count as Shorts.",
        source: "https://support.google.com/youtube/answer/15424877?hl=en",
    },
]

const faqs = [
    {
        q: "Can I post one video to TikTok, Reels and Shorts at the same time?",
        a: "Yes. Upload the video once in Chiyu, pick TikTok, Instagram and YouTube, and schedule it. Chiyu sends it to each platform at the time you choose.",
    },
    {
        q: "How long can my video be?",
        a: "Keep it under 3 minutes if you want it to work on all three. YouTube counts square or vertical videos up to 3 minutes as Shorts, and Instagram Reels made through its API can run from 3 seconds to 15 minutes.",
    },
    {
        q: "What size should my video be?",
        a: "Use a vertical 9:16 video, like 1080 x 1920. That's what Instagram recommends for Reels, and it's the shape TikTok and Shorts are built for. Uploads in Chiyu can be up to 100MB.",
    },
    {
        q: "Does Chiyu post as a Reel on Instagram?",
        a: "Yes. When you add a video and pick Instagram, Chiyu posts it as a Reel.",
    },
    {
        q: "How does Chiyu know to post my video as a YouTube Short?",
        a: "Choose the 9:16 option for YouTube when you create the post. YouTube treats square or vertical videos up to 3 minutes as Shorts.",
    },
    {
        q: "Can I write a different caption for each platform?",
        a: "You write one main caption and Chiyu adds the extras each platform needs, like a title for YouTube and comment, Duet and Stitch settings for TikTok. TikTok captions are trimmed to the first 150 characters, so put the important part up front.",
    },
    {
        q: "What happens if a platform won't accept my video?",
        a: "Chiyu checks each platform's rules before you schedule. If something won't work, like a photo sent to TikTok, it tells you what's wrong so you can fix it first.",
    },
    {
        q: "Is it free?",
        a: "Yes. Chiyu is free while it's in beta. Sign up, connect your accounts and schedule your first video in a few minutes.",
    },
]

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebPage",
            "@id": `${URL}#webpage`,
            url: URL,
            name: TITLE,
            description: DESCRIPTION,
            isPartOf: { "@type": "WebSite", name: "Chiyu", url: SITE_URL },
            about: { "@id": `${URL}#app` },
            breadcrumb: { "@id": `${URL}#breadcrumb` },
        },
        {
            "@type": "SoftwareApplication",
            "@id": `${URL}#app`,
            name: "Chiyu",
            url: SITE_URL,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            description:
                "Social media scheduler for creators. Upload a video once and schedule it to TikTok, Instagram Reels and YouTube Shorts.",
            featureList: [
                "Schedule one video to TikTok, Instagram Reels and YouTube Shorts",
                "Checks each platform's rules before you schedule",
                "TikTok comment, Duet and Stitch settings",
                "Calendar and media library",
            ],
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: "Free while in beta" },
        },
        {
            "@type": "BreadcrumbList",
            "@id": `${URL}#breadcrumb`,
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                { "@type": "ListItem", position: 2, name: "Features", item: `${SITE_URL}/features` },
                { "@type": "ListItem", position: 3, name: "Schedule TikTok, Reels and Shorts", item: URL },
            ],
        },
        {
            "@type": "FAQPage",
            "@id": `${URL}#faq`,
            mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
        },
    ],
}

function CtaButton({ label = "Get started free" }: { label?: string }) {
    return (
        <Link href="/signup">
            <Button
                size="lg"
                className="rounded-full bg-primary text-primary-foreground text-lg md:text-xl px-8 md:px-12 py-6 md:py-8 h-auto font-bold tracking-tight transition-all hover:scale-105 active:scale-95 border-0"
            >
                {label}
            </Button>
        </Link>
    )
}

export default function ScheduleTikTokReelsShortsPage() {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground font-sans">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
            />
            <SiteHeader />

            <main className="flex-1">
                {/* Hero: answers the search right away */}
                <section className="relative w-full pt-16 lg:pt-24 pb-12 md:pb-16 overflow-hidden bg-white dark:bg-black transition-colors duration-500">
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="absolute top-0 right-[-10%] w-[1000px] h-[1000px] bg-primary/10 dark:bg-primary/20 rounded-full blur-[140px] opacity-20" />
                    </div>

                    <div className="container relative z-10 px-6">
                        <nav aria-label="Breadcrumb" className="max-w-5xl mx-auto mb-6 text-sm text-muted-foreground text-center">
                            <Link href="/features" className="hover:text-primary transition-colors">Features</Link>
                            <span className="mx-2">/</span>
                            <span>TikTok, Reels and Shorts</span>
                        </nav>
                        <div className="max-w-5xl mx-auto text-center space-y-6">
                            <div className="inline-flex items-center space-x-2 border px-3 py-1 rounded-full text-sm font-medium bg-primary/10 border-primary/20 text-primary">
                                <Video className="h-4 w-4" />
                                <span>Short videos</span>
                            </div>
                            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black font-heading tracking-tighter text-slate-900 dark:text-white leading-[1.1]">
                                Schedule TikTok, Reels and Shorts <br className="hidden md:block" />
                                from <span className="text-primary italic">one upload.</span>
                            </h1>
                            <p className="text-base md:text-xl text-slate-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed font-medium">
                                Schedule TikTok, Reels and Shorts with Chiyu by uploading your video once, picking your accounts and choosing a time. Chiyu checks each platform's rules first, then posts it for you.
                            </p>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
                                <CtaButton />
                            </div>
                            <p className="text-sm text-muted-foreground">Free while in beta. No credit card.</p>
                            <div className="flex flex-wrap justify-center items-center gap-6 md:gap-10 pt-4">
                                {platforms.map((p) => (
                                    <div key={p.name} className="flex items-center gap-2">
                                        <div className="bg-white p-2 rounded-full shadow-sm border border-gray-100 flex items-center justify-center">
                                            <img src={p.icon} alt={p.name} loading="lazy" decoding="async" className="h-4 w-4 object-contain" />
                                        </div>
                                        <span className="text-sm font-medium text-foreground">{p.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Benefits */}
                <section className="w-full py-20 bg-background relative border-y border-border/50">
                    <div className="container px-6">
                        <div className="grid lg:grid-cols-3 gap-12 max-w-6xl mx-auto">
                            {benefits.map((b) => (
                                <div key={b.title} className="space-y-4">
                                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                        <b.icon className="h-6 w-6" />
                                    </div>
                                    <h2 className="text-xl font-bold font-heading">{b.title}</h2>
                                    <p className="text-muted-foreground">{b.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Founder story */}
                <section className="w-full py-24 bg-secondary/30 overflow-hidden transition-colors duration-500">
                    <div className="container px-6">
                        <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
                            <div className="space-y-6">
                                <h2 className="text-3xl md:text-5xl font-bold font-heading leading-tight">
                                    Why I built <span className="text-primary italic">this.</span>
                                </h2>
                                <p className="text-slate-600 dark:text-gray-400 text-lg leading-relaxed">
                                    I run my own brands, and the part that ate my time wasn't making the videos. It was posting the same clip to TikTok, then Instagram, then YouTube, one app at a time.
                                </p>
                                <p className="text-slate-600 dark:text-gray-400 text-lg leading-relaxed">
                                    Creators should spend their time making content, not scheduling it. So I built Chiyu to do the posting part. Since switching my own accounts over, I save about <strong className="text-foreground">37 minutes every day</strong>.
                                </p>
                                <p className="text-sm text-muted-foreground">Art Gonzales, founder of Chiyu</p>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full opacity-40" />
                                <div className="relative bg-white/5 border border-white/10 rounded-3xl p-8 aspect-video flex flex-col items-center justify-center gap-4 overflow-hidden">
                                    <Smartphone className="h-20 w-20 text-primary opacity-60 group-hover:scale-110 transition-transform duration-500" />
                                    <p className="text-4xl md:text-5xl font-black font-heading text-foreground">37 min</p>
                                    <p className="text-muted-foreground">saved every day</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* How it works */}
                <section className="w-full py-20 md:py-28 bg-background relative overflow-hidden">
                    <div className="container px-6 relative z-10">
                        <div className="max-w-5xl mx-auto text-center space-y-12">
                            <h2 className="text-4xl md:text-6xl font-bold font-heading text-foreground">
                                How to schedule one video <span className="italic text-primary">everywhere</span>
                            </h2>
                            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6 text-left">
                                {steps.map((s) => (
                                    <div key={s.n} className="space-y-4 p-6 rounded-2xl bg-secondary/20 border border-secondary/30 hover:border-primary/30 transition-colors">
                                        <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary font-bold">{s.n}</div>
                                        <h3 className="text-xl font-bold text-foreground">{s.title}</h3>
                                        <p className="text-muted-foreground text-sm">{s.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* What each platform takes */}
                <section className="w-full py-20 bg-background relative border-y border-border/50">
                    <div className="container px-6">
                        <div className="text-center mb-12 space-y-4">
                            <h2 className="text-3xl md:text-5xl font-bold font-heading text-foreground">What each platform takes</h2>
                            <p className="text-muted-foreground max-w-2xl mx-auto">
                                Make it vertical (9:16) and keep it under 3 minutes, and one video works on all three. Uploads in Chiyu can be up to 100MB.
                            </p>
                        </div>
                        <div className="max-w-4xl mx-auto overflow-hidden rounded-2xl border border-border bg-card/50">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-muted/30 border-b border-border">
                                        <th className="p-4 md:p-6 text-sm font-bold text-muted-foreground">Platform</th>
                                        <th className="p-4 md:p-6 text-sm font-bold text-muted-foreground">What works</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {specs.map((s) => (
                                        <tr key={s.name} className="hover:bg-primary/5 transition-colors">
                                            <td className="p-4 md:p-6 font-bold text-foreground whitespace-nowrap">{s.name}</td>
                                            <td className="p-4 md:p-6 text-muted-foreground text-sm">
                                                {s.text}
                                                {s.source && (
                                                    <>
                                                        {" "}
                                                        <a href={s.source} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                                            Source
                                                        </a>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                {/* More in Chiyu: internal links */}
                <section className="w-full py-20 bg-secondary/30">
                    <div className="container px-6">
                        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
                            <Link href="/features" className="p-6 rounded-2xl bg-background border border-border hover:border-primary/40 transition-colors space-y-2">
                                <CalendarDays className="h-6 w-6 text-primary" />
                                <h3 className="text-lg font-bold">See every feature</h3>
                                <p className="text-sm text-muted-foreground">Calendar, media library, link in bio, analytics and more.</p>
                            </Link>
                            <Link href="/blog/how-often-should-creators-post" className="p-6 rounded-2xl bg-background border border-border hover:border-primary/40 transition-colors space-y-2">
                                <Clock className="h-6 w-6 text-primary" />
                                <h3 className="text-lg font-bold">How often should you post?</h3>
                                <p className="text-sm text-muted-foreground">Pick a number you can actually keep up with.</p>
                            </Link>
                            <Link href="/blog/stop-scripting-tiktoks" className="p-6 rounded-2xl bg-background border border-border hover:border-primary/40 transition-colors space-y-2">
                                <Video className="h-6 w-6 text-primary" />
                                <h3 className="text-lg font-bold">Stop scripting your TikToks</h3>
                                <p className="text-sm text-muted-foreground">Why unscripted videos often land better.</p>
                            </Link>
                        </div>
                    </div>
                </section>

                {/* FAQ */}
                <section className="w-full py-20 md:py-28 bg-background">
                    <div className="container px-6">
                        <div className="max-w-3xl mx-auto space-y-10">
                            <h2 className="text-3xl md:text-5xl font-bold font-heading text-center">Questions creators ask</h2>
                            <div className="divide-y divide-border border-y border-border">
                                {faqs.map((f) => (
                                    <details key={f.q} className="group py-5">
                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-semibold text-lg [&::-webkit-details-marker]:hidden">
                                            <h3>{f.q}</h3>
                                            <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                                        </summary>
                                        <p className="mt-3 text-muted-foreground leading-relaxed">{f.a}</p>
                                    </details>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Bottom CTA */}
                <section className="w-full py-20 bg-background border-t border-border/50">
                    <div className="container px-6">
                        <div className="max-w-3xl mx-auto text-center space-y-8">
                            <h2 className="text-4xl md:text-5xl font-bold font-heading text-foreground">Spend your time making videos</h2>
                            <p className="text-xl text-muted-foreground">Upload once, pick a time, and let Chiyu post to TikTok, Reels and Shorts for you.</p>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                                <CtaButton />
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <SiteFooter />
        </div>
    )
}
