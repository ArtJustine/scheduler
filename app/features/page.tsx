import { Button } from "@/components/ui/button"
import { Calendar, BarChart3, Video, Linkedin, Layers, Link as LucideLink, Bot, Globe, ArrowRight } from "lucide-react"
import Link from "next/link"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

const platforms = [
    { name: "Instagram", icon: "/instagram.webp", live: true },
    { name: "Threads", icon: "/threads.webp", live: true },
    { name: "LinkedIn", icon: "/linkedin.webp", live: true },
    { name: "Bluesky", icon: "/bluesky.webp", live: true },
    { name: "Facebook", icon: "/facebook.webp", live: true },
    { name: "TikTok", icon: "/tiktok.webp", live: true },
    { name: "YouTube", icon: "/youtube.webp", live: true },
    { name: "Pinterest", icon: "/pinterest.webp", live: true },
    { name: "X", icon: "/x.webp", live: false },
]

const basics = [
    {
        icon: Layers,
        title: "One place for all your accounts",
        line: "Write it once, post it everywhere.",
        text: "Connect your accounts, write your post, and pick which ones it goes to. Chiyu checks each platform's rules before you schedule, so you find out about a problem now and not when the post fails.",
    },
    {
        icon: Calendar,
        title: "Schedule it and walk away",
        line: "Your posts go out on time.",
        text: "Pick a date and time and Chiyu posts for you, even when your laptop is closed. You can line up posts days or weeks ahead.",
    },
    {
        icon: BarChart3,
        title: "See how your accounts are doing",
        line: "Your numbers on one page.",
        text: "Followers, posts and views for each connected account, all on one page. No more opening five apps to check.",
    },
]

const rows = [
    {
        icon: Video,
        tag: "Short videos",
        title: "Post videos to TikTok, Reels and Shorts",
        text: "Upload a video once and send it to TikTok, Instagram Reels and YouTube Shorts. Chiyu tells you if a platform won't take it before you schedule.",
        href: "/features/schedule-tiktok-reels-shorts",
        tint: "bg-primary/10 border-primary/20 text-primary",
        glow: "bg-primary/20",
    },
    {
        icon: Linkedin,
        tag: "LinkedIn",
        title: "Post to LinkedIn with the rest",
        text: "Text posts, images, videos and article links all work. Keep your work posts and your video posts in the same schedule.",
        tint: "bg-blue-500/10 border-blue-500/20 text-blue-400",
        glow: "bg-blue-500/20",
    },
    {
        icon: Calendar,
        tag: "Calendar and library",
        title: "See your whole month",
        text: "The calendar shows everything you have lined up. The media library keeps your images and videos in one spot so you can reuse them.",
        tint: "bg-purple-500/10 border-purple-500/20 text-purple-400",
        glow: "bg-purple-500/20",
    },
    {
        icon: LucideLink,
        tag: "Link in bio",
        title: "A link page for your bio",
        text: "Make a simple page with your links, pick your colors, and put it in your bio on every platform.",
        tint: "bg-orange-500/10 border-orange-500/20 text-orange-400",
        glow: "bg-orange-500/20",
    },
    {
        icon: Bot,
        tag: "Works with Claude",
        title: "Run Chiyu from a chat with Claude",
        text: "Connect Chiyu to Claude and just say what you want. Ask it to schedule a post, check how your accounts did this week, or line up a blog article.",
        tint: "bg-green-500/10 border-green-500/20 text-green-400",
        glow: "bg-green-500/20",
    },
    {
        icon: Globe,
        tag: "Blog articles",
        title: "Schedule articles to your own site",
        text: "Connect your WordPress site or Shopify blog and schedule articles the same way you schedule posts. Chiyu publishes them at the time you pick.",
        tint: "bg-pink-500/10 border-pink-500/20 text-pink-400",
        glow: "bg-pink-500/20",
    },
]

const table = [
    { name: "Instagram", text: "Photos and videos. Videos post as Reels." },
    { name: "Threads", text: "Text, one image or one video, up to 500 characters." },
    { name: "LinkedIn", text: "Text, image, video or an article link." },
    { name: "Bluesky", text: "Text, image or video, up to 300 characters." },
    { name: "Facebook", text: "Text, one image or one video." },
    { name: "TikTok", text: "Video posts." },
    { name: "YouTube", text: "Videos and Shorts." },
    { name: "Pinterest", text: "Pins with an image or a video." },
    { name: "Calendar", text: "See every scheduled post in one view." },
    { name: "Media library", text: "Keep your images and videos in one place." },
    { name: "Link in bio", text: "A page of links you can put in your bio." },
    { name: "Analytics", text: "Followers, posts and views for your connected accounts." },
    { name: "Workspaces", text: "Keep each brand or client in its own space." },
    { name: "Claude connection", text: "Schedule and check stats by chatting with Claude." },
    { name: "Blog articles", text: "Schedule articles to WordPress or a Shopify blog." },
]

const steps = [
    { n: "1", title: "Connect", text: "Link your social accounts and your blog." },
    { n: "2", title: "Write", text: "Add your text, images or video and pick where it goes." },
    { n: "3", title: "Pick a time", text: "Choose the date and time, then schedule it." },
    { n: "4", title: "Check how it did", text: "Look at your numbers on the analytics page." },
]

export default function FeaturesPage() {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground font-sans">
            <SiteHeader />

            {/* Hero */}
            <section className="relative w-full py-6 md:py-12 lg:py-16 pt-16 lg:pt-24 overflow-hidden bg-white dark:bg-black transition-colors duration-500">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-0 right-[-10%] w-[1000px] h-[1000px] bg-primary/10 dark:bg-primary/20 rounded-full blur-[140px] opacity-20" />
                </div>

                <div className="container relative z-10 px-6">
                    <div className="max-w-5xl mx-auto text-center space-y-6">
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-black font-heading tracking-tighter text-slate-900 dark:text-white leading-[1.1]">
                            Post everywhere <br />
                            from <span className="text-primary italic">one place.</span>
                        </h1>
                        <p className="text-base md:text-xl text-slate-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed font-medium">
                            Chiyu schedules your posts to Instagram, Threads, LinkedIn, Bluesky, Facebook, TikTok, YouTube and Pinterest. Write it once, pick a time, and it goes out.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
                            <Link href="/signup">
                                <Button size="lg" className="rounded-full bg-primary text-primary-foreground text-lg md:text-xl px-8 md:px-12 py-6 md:py-8 h-auto font-bold tracking-tight transition-all hover:scale-105 active:scale-95 border-0">
                                    Get started free
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Platforms */}
            <section className="w-full py-12 bg-background border-b border-border/50">
                <div className="container px-6">
                    <div className="flex flex-col items-center space-y-8">
                        <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest text-center">Where you can post</p>
                        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12">
                            {platforms.map((p) => (
                                <div key={p.name} className={`flex flex-col items-center space-y-2 group ${p.live ? "" : "opacity-40"}`}>
                                    <div className="bg-white p-2 rounded-full shadow-sm border border-gray-100 flex items-center justify-center">
                                        <img src={p.icon} alt={p.name} loading="lazy" decoding="async" className="h-4 w-4 object-contain group-hover:scale-110 transition-transform" />
                                    </div>
                                    <span className={`text-[10px] font-medium hidden md:block uppercase tracking-tighter ${p.live ? "text-primary" : ""}`}>{p.name}</span>
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-muted-foreground">X is not supported yet.</p>
                    </div>
                </div>
            </section>

            {/* The basics */}
            <section className="w-full py-24 bg-background relative border-y border-border/50">
                <div className="container px-6">
                    <div className="grid lg:grid-cols-3 gap-12">
                        {basics.map((b) => (
                            <div key={b.title} className="space-y-4">
                                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                    <b.icon className="h-6 w-6" />
                                </div>
                                <h3 className="text-xl font-bold font-heading">{b.title}</h3>
                                <p className="text-muted-foreground italic">{b.line}</p>
                                <p className="text-muted-foreground">{b.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* What you can do */}
            <section className="w-full py-24 bg-secondary/30 text-foreground overflow-hidden transition-colors duration-500">
                <div className="container px-6">
                    <div className="max-w-4xl mb-16">
                        <h2 className="text-4xl md:text-6xl font-bold font-heading mb-6">Made for <span className="text-primary italic">creators.</span></h2>
                        <p className="text-xl text-slate-600 dark:text-gray-400">Here is what Chiyu does.</p>
                    </div>

                    <div className="grid gap-20">
                        {rows.map((r, i) => (
                            <div key={r.title} className="grid md:grid-cols-2 gap-12 items-center">
                                <div className={`space-y-6 ${i % 2 ? "md:order-2" : ""}`}>
                                    <div className={`inline-flex items-center space-x-2 border px-3 py-1 rounded-full text-sm font-medium ${r.tint}`}>
                                        <r.icon className="h-4 w-4" />
                                        <span>{r.tag}</span>
                                    </div>
                                    <h3 className="text-3xl md:text-5xl font-bold font-heading leading-tight">
                                        {r.href ? <Link href={r.href} className="hover:text-primary transition-colors">{r.title}</Link> : r.title}
                                    </h3>
                                    <p className="text-slate-600 dark:text-gray-400 text-lg leading-relaxed">{r.text}</p>
                                    {r.href && (
                                        <Link href={r.href} className="inline-flex items-center gap-2 font-semibold text-primary hover:underline">
                                            How video scheduling works <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    )}
                                </div>
                                <div className={`relative group ${i % 2 ? "md:order-1" : ""}`}>
                                    <div className={`absolute inset-0 ${r.glow} blur-[100px] rounded-full opacity-40`} />
                                    <div className="relative bg-white/5 border border-white/10 rounded-3xl p-8 aspect-video flex items-center justify-center overflow-hidden">
                                        <r.icon className={`h-24 w-24 opacity-60 group-hover:scale-110 transition-transform duration-500 ${r.tint.split(" ").pop()}`} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* What works today */}
            <section className="w-full py-24 bg-background relative border-b border-border/50">
                <div className="container px-6">
                    <div className="text-center mb-16 space-y-4">
                        <h2 className="text-3xl md:text-5xl font-bold font-heading text-foreground">What works today</h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto">Everything on this list is live right now.</p>
                    </div>

                    <div className="max-w-5xl mx-auto overflow-hidden rounded-2xl border border-border bg-card/50">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-muted/30 border-b border-border">
                                        <th className="p-4 md:p-6 text-sm font-bold text-muted-foreground">Feature</th>
                                        <th className="p-4 md:p-6 text-sm font-bold text-muted-foreground">What it does</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {table.map((item) => (
                                        <tr key={item.name} className="hover:bg-primary/5 transition-colors">
                                            <td className="p-4 md:p-6 font-bold text-foreground">{item.name}</td>
                                            <td className="p-4 md:p-6 text-muted-foreground text-sm">{item.text}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>

            {/* Steps */}
            <section className="w-full py-20 md:py-32 bg-background relative overflow-hidden">
                <div className="container px-6 relative z-10">
                    <div className="max-w-5xl mx-auto text-center space-y-12">
                        <h2 className="text-4xl md:text-6xl font-bold font-heading text-foreground">
                            How it <span className="italic text-primary">works</span>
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

            {/* CTA */}
            <section className="w-full py-20 bg-background border-t border-border/50">
                <div className="container px-6">
                    <div className="max-w-3xl mx-auto text-center space-y-8">
                        <h2 className="text-4xl md:text-5xl font-bold font-heading text-foreground">Ready to try it?</h2>
                        <p className="text-xl text-muted-foreground">Connect your accounts and schedule your first post in a few minutes.</p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link href="/signup">
                                <Button size="lg" className="rounded-full bg-primary text-primary-foreground text-lg md:text-xl px-8 md:px-12 py-6 md:py-8 h-auto font-bold tracking-tight transition-all hover:scale-105 active:scale-95 border-0">
                                    Get started free
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <SiteFooter />
        </div>
    )
}
