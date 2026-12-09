import { FloatingIcon } from "@/components/landing/floating-icon"
import { DashboardShowcase } from "@/components/landing/dashboard-showcase"
import { Button } from "@/components/ui/button"
import { Calendar, Zap, ThumbsUp, Instagram, Youtube, Video, ArrowRight, Star, CheckCircle2, QrCode, Globe, Clock, Layers, ShieldCheck, Mail, Edit3, BarChart3, Facebook, Twitter, Linkedin, Play, LayoutDashboard } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground font-sans">
      <SiteHeader />

      {/* Hero Section - Minimalist Apple-style */}
      <section className="relative w-full min-h-[85vh] flex items-center justify-center overflow-hidden bg-white dark:bg-black transition-colors duration-500">
        {/* Floating Social Platform Icons - Desktop */}
        <div className="absolute inset-0 pointer-events-none hidden md:block">
          <FloatingIcon initialPos={{ top: "15%", left: "10%" }} className="animate-float-slow animate-bounce-subtle-delay-1">
            <div className="w-24 h-24 bg-white rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex items-center justify-center border border-gray-100 group hover:scale-110 transition-transform duration-500">
              <img src="/instagram.webp" alt="Instagram" className="w-16 h-16 object-contain" />
            </div>
          </FloatingIcon>

          <FloatingIcon initialPos={{ top: "12%", right: "12%" }} className="animate-float-fast animate-bounce-subtle-delay-3">
            <div className="w-28 h-28 bg-white rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex items-center justify-center border border-gray-100 group hover:scale-110 transition-transform duration-500">
              <img src="/youtube.webp" alt="YouTube" className="w-18 h-18 object-contain" />
            </div>
          </FloatingIcon>

          <FloatingIcon initialPos={{ top: "48%", left: "8%" }} className="animate-float-medium animate-bounce-subtle-slower">
            <div className="w-32 h-32 bg-white rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex items-center justify-center border border-gray-100 group hover:scale-110 transition-transform duration-500">
              <img src="/tiktok.webp" alt="TikTok" className="w-16 h-16 object-contain" />
            </div>
          </FloatingIcon>

          <FloatingIcon initialPos={{ top: "42%", right: "8%" }} className="animate-float animate-bounce-subtle-delay-5">
            <div className="w-28 h-28 bg-white rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex items-center justify-center border border-gray-100 group hover:scale-105 transition-transform duration-500">
              <img src="/facebook.webp" alt="Facebook" className="w-14 h-14 object-contain" />
            </div>
          </FloatingIcon>

          <FloatingIcon initialPos={{ bottom: "12%", left: "18%" }} className="animate-float-fast animate-bounce-subtle-fast">
            <div className="w-24 h-24 bg-white rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex items-center justify-center border border-gray-100 group hover:scale-110 transition-transform duration-500">
              <img src="/linkedin.webp" alt="LinkedIn" className="w-12 h-12 object-contain" />
            </div>
          </FloatingIcon>

          <FloatingIcon initialPos={{ bottom: "8%", right: "22%" }} className="animate-float-medium animate-bounce-subtle-slow">
            <div className="w-20 h-20 bg-white rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex items-center justify-center border border-gray-100 group hover:scale-110 transition-transform duration-500">
              <img src="/threads.webp" alt="Threads" className="w-10 h-10 object-contain" />
            </div>
          </FloatingIcon>

          <FloatingIcon initialPos={{ bottom: "5%", left: "35%" }} className="animate-float animate-bounce-subtle-delay-6">
            <div className="w-24 h-24 bg-white rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex items-center justify-center border border-gray-100 group hover:scale-105 transition-transform duration-500">
              <img src="/bluesky.webp" alt="Bluesky" className="w-12 h-12 object-contain" />
            </div>
          </FloatingIcon>

          <FloatingIcon initialPos={{ top: "35%", left: "25%" }} className="animate-float-slow animate-bounce-subtle-delay-2">
            <div className="w-22 h-22 bg-white rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex items-center justify-center border border-gray-100 group hover:scale-110 transition-transform duration-500 p-4">
              <img src="/pinterest.webp" alt="Pinterest" className="w-12 h-12 object-contain" />
            </div>
          </FloatingIcon>
        </div>

        {/* Mobile Icons (Simplified overlay) */}
        <div className="absolute inset-0 pointer-events-none md:hidden opacity-[0.15] dark:opacity-[0.25] overflow-hidden">
          <FloatingIcon initialPos={{ top: "10%", left: "10%" }} className="animate-float-slow animate-bounce-subtle-delay-3">
            <div className="bg-white p-2 rounded-full shadow-lg border border-gray-100 flex items-center justify-center w-16 h-16">
              <img src="/instagram.webp" alt="Instagram" className="w-8 h-8 object-contain" />
            </div>
          </FloatingIcon>
          <FloatingIcon initialPos={{ top: "15%", left: "70%" }} className="animate-float-fast animate-bounce-subtle-delay-1">
            <div className="bg-white p-2.5 rounded-full shadow-lg border border-gray-100 flex items-center justify-center w-20 h-20">
              <img src="/youtube.webp" alt="YouTube" className="w-10 h-10 object-contain" />
            </div>
          </FloatingIcon>
          <FloatingIcon initialPos={{ top: "60%", left: "15%" }} className="animate-float-medium animate-bounce-subtle-delay-4">
            <div className="bg-white p-3 rounded-full shadow-lg border border-gray-100 flex items-center justify-center w-24 h-24">
              <img src="/tiktok.webp" alt="TikTok" className="w-12 h-12 object-contain" />
            </div>
          </FloatingIcon>
        </div>

        <div className="container relative z-10 px-6 pt-24 md:pt-32 pb-12">
          <div className="max-w-5xl mx-auto text-center space-y-8 md:space-y-10">
            <h1 className="text-4xl md:text-7xl lg:text-[100px] font-extrabold font-heading tracking-tight text-slate-900 dark:text-white leading-[0.9] md:leading-[0.85] animate-in fade-in slide-in-from-bottom-8 duration-1000">
              Manage <span className="text-primary italic">All</span> Your <br className="hidden lg:block" />
              Social Media <br className="hidden lg:block" />
              in One Place
            </h1>

            <p className="text-base md:text-xl lg:text-2xl text-slate-500 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed font-medium animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
              Plan once, schedule it, and Chiyu posts to Instagram, TikTok, YouTube, Threads, Facebook, LinkedIn, Pinterest and Bluesky for you. Free while we are in beta.
            </p>

            <div className="flex justify-center pt-4 md:pt-6 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
              <Link href="/signup">
                <Button size="lg" className="rounded-full bg-primary text-primary-foreground text-sm md:text-base px-8 h-12 font-bold uppercase tracking-wider transition-all hover:scale-105 active:scale-95 border-0">
                  Join the free beta
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard showcase */}
      <DashboardShowcase />

      {/* Efficiency First Section */}
      <section className="w-full py-24 bg-background relative border-y border-border/50">
        <div className="container px-6">
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold font-heading">8 platforms, one place</h3>
              <p className="text-muted-foreground italic">Write once, post everywhere.</p>
              <p className="text-muted-foreground">
                Connect Instagram, TikTok, YouTube, Threads, Facebook, LinkedIn, Pinterest and Bluesky. Chiyu knows what each one accepts, so you only see options that work. For example, TikTok takes video only, and LinkedIn takes text, image, video or an article link.
              </p>
            </div>
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold font-heading">Safe by design</h3>
              <p className="text-muted-foreground italic">No passwords shared.</p>
              <p className="text-muted-foreground">
                You connect through each platform's official login (OAuth), so Chiyu never sees your password. Bluesky uses an app password you make just for Chiyu. You can disconnect any account at any time.
              </p>
            </div>
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold font-heading">AI insights</h3>
              <p className="text-muted-foreground italic">Know what is working.</p>
              <p className="text-muted-foreground">
                Chiyu reads your analytics and gives you plain-language tips on what to post more of. A trends page shows what is picking up right now.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="w-full py-20 md:py-32 bg-background relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[length:50px_50px]" />
        <div className="container px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-16">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-6xl font-bold font-heading text-foreground">
                Your social media, <span className="italic text-primary">effortlessly</span>
              </h2>
              <p className="text-xl text-muted-foreground">
                Four steps. All of them work today.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
              <div className="p-8 rounded-2xl glass-card border border-primary/20 hover:border-primary/50 transition-all group">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Star className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-2xl font-bold font-heading mb-3">Captions and hashtags</h3>
                <p className="text-muted-foreground">
                  Save your best captions and hashtag sets, and reuse them in one tap.
                </p>
              </div>

              <div className="p-8 rounded-2xl glass-card border border-primary/20 hover:border-primary/50 transition-all group">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-2xl font-bold font-heading mb-3">Works with Claude</h3>
                <p className="text-muted-foreground">
                  Connect Claude to Chiyu and ask it to schedule posts, check analytics or manage workspaces for you.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-4 gap-6 pt-8">
              {/* Step 1: Create */}
              <div className="space-y-4 p-6 rounded-2xl bg-secondary/20 border border-secondary/30 hover:border-primary/30 transition-colors">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-blue-500/20 text-blue-500 mx-auto">
                  <Edit3 className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-foreground">Create</h3>
                <p className="text-muted-foreground text-sm">
                  Write your post, add an image or video, pick your platforms.
                </p>
              </div>

              {/* Step 2: Schedule */}
              <div className="space-y-4 p-6 rounded-2xl bg-secondary/20 border border-secondary/30 hover:border-primary/30 transition-colors">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-purple-500/20 text-purple-500 mx-auto">
                  <Calendar className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-foreground">Schedule</h3>
                <p className="text-muted-foreground text-sm">
                  Choose a date and time, or post right now.
                </p>
              </div>

              {/* Step 3: Publish */}
              <div className="space-y-4 p-6 rounded-2xl border border-border bg-card/50 hover:border-primary transition-colors">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 text-primary mx-auto">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-foreground">Publish</h3>
                <p className="text-muted-foreground text-sm">
                  Chiyu posts for you, even when you are offline.
                </p>
              </div>

              {/* Step 4: Analyze */}
              <div className="space-y-4 p-6 rounded-2xl bg-secondary/20 border border-secondary/30 hover:border-primary/30 transition-colors">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-orange-500/20 text-orange-500 mx-auto">
                  <BarChart3 className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-foreground">Analyze</h3>
                <p className="text-muted-foreground text-sm">
                  See how each post and account is doing.
                </p>
              </div>
            </div>

            <div className="pt-8">
              <Link href="/signup">
                <Button size="lg" className="rounded-full bg-primary text-primary-foreground text-sm md:text-base px-8 h-12 font-bold tracking-tight transition-all hover:scale-105 active:scale-95 border-0">
                  Join the free beta
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* See it in action */}
      <section className="w-full py-20 md:py-28 bg-background border-t border-border/50">
        <div className="container px-6">
          <div className="text-center mb-10 space-y-3">
            <h2 className="text-3xl md:text-5xl font-bold font-heading">See it in action</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              This is the analytics page, with real numbers from my own accounts. All of your connected accounts in one view.
            </p>
          </div>
          <div className="max-w-5xl mx-auto rounded-2xl overflow-hidden border border-border shadow-2xl">
            <Image
              src="/screenshots/analytics.webp"
              alt="Chiyu analytics page showing followers, posts and views across connected accounts"
              width={1470}
              height={739}
              sizes="(min-width: 1024px) 1024px, 100vw"
              className="w-full h-auto"
            />
          </div>
        </div>
      </section>

      {/* Connect to Claude (MCP) */}
      <section className="w-full py-20 md:py-28 bg-secondary/5 border-t border-border/50">
        <div className="container px-6">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <h2 className="text-3xl md:text-5xl font-bold font-heading">Connect Chiyu to Claude</h2>
            <p className="text-muted-foreground text-lg">
              Plug Chiyu into Claude with MCP, then just tell Claude what to post. Ask it to schedule a post, check how your accounts are doing, or line up a blog article, all from a chat.
            </p>
          </div>
          <div className="max-w-3xl mx-auto mt-10 grid gap-4 md:grid-cols-3 text-left">
            <div className="rounded-2xl border border-border bg-background p-6">
              <div className="text-sm font-semibold text-primary mb-2">1</div>
              <p className="font-semibold mb-1">Make a key</p>
              <p className="text-sm text-muted-foreground">In Chiyu, go to Settings, then Account, and create a Claude connection key.</p>
            </div>
            <div className="rounded-2xl border border-border bg-background p-6">
              <div className="text-sm font-semibold text-primary mb-2">2</div>
              <p className="font-semibold mb-1">Add it to Claude</p>
              <p className="text-sm text-muted-foreground">Add a custom connector in Claude with the Chiyu URL and your key in the Authorization header.</p>
            </div>
            <div className="rounded-2xl border border-border bg-background p-6">
              <div className="text-sm font-semibold text-primary mb-2">3</div>
              <p className="font-semibold mb-1">Ask Claude</p>
              <p className="text-sm text-muted-foreground">Try "Schedule this for 9am on Instagram and LinkedIn" or "How did my posts do this week?"</p>
            </div>
          </div>
          <div className="text-center mt-10">
            <Button asChild size="lg" className="rounded-full px-8">
              <Link href="/signup">Get started free <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Gallery */}
      <section id="features" className="w-full py-24 bg-gradient-to-b from-black to-gray-950">
        <div className="container px-6">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-5xl font-bold font-heading text-white">Full-Stack Control</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">What you can use today.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {/* Dashboard Preview */}
            <div className="rounded-xl overflow-hidden bg-white/5 border border-white/10 p-6 flex flex-col space-y-6">
              <div className="aspect-video bg-gradient-to-br from-purple-600/20 to-blue-600/20 rounded-lg flex items-center justify-center">
                <LayoutDashboard className="h-16 w-16 text-purple-400" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-bold text-white">Universal Dashboard</h4>
                <p className="text-sm text-gray-400">See your connected accounts, upcoming posts and activity in one dashboard.</p>
              </div>
            </div>

            {/* Content Preview */}
            <div className="rounded-xl overflow-hidden bg-white/5 border border-white/10 p-6 flex flex-col space-y-6">
              <div className="aspect-video bg-gradient-to-br from-pink-600/20 to-purple-600/20 rounded-lg flex items-center justify-center">
                <Layers className="h-16 w-16 text-pink-400" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-bold text-white">Smart Posts</h4>
                <p className="text-sm text-gray-400">Each platform only offers what it really supports. Chiyu checks your post before it goes out, so you do not find out about a rejected upload later.</p>
              </div>
            </div>

            {/* Video Preview */}
            <div className="rounded-xl overflow-hidden bg-white/5 border border-white/10 p-6 flex flex-col space-y-6">
              <div className="aspect-video bg-gradient-to-br from-red-600/20 to-orange-600/20 rounded-lg flex items-center justify-center">
                <Youtube className="h-16 w-16 text-red-400" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-bold text-white">Reels, Shorts and TikTok</h4>
                <p className="text-sm text-gray-400">Post Reels, Shorts and TikToks from one upload.</p>
              </div>
            </div>

            {/* Automation Preview */}
            <div className="rounded-xl overflow-hidden bg-white/5 border border-white/10 p-6 flex flex-col space-y-6">
              <div className="aspect-video bg-gradient-to-br from-gray-800 to-black rounded-lg flex items-center justify-center">
                <Clock className="h-16 w-16 text-white" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-bold text-white">Precision Scheduling</h4>
                <p className="text-sm text-gray-400">Queue posts ahead of time. They publish on schedule, even if you are offline.</p>
              </div>
            </div>

            {/* Analytics Preview */}
            <div className="rounded-xl overflow-hidden bg-white/5 border border-white/10 p-6 flex flex-col space-y-6">
              <div className="aspect-video bg-gradient-to-br from-green-600/20 to-emerald-600/20 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-16 w-16 text-green-400" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-bold text-white">Analytics</h4>
                <p className="text-sm text-gray-400">Analytics for your accounts, with AI tips on what to do next.</p>
              </div>
            </div>

            {/* Calendar Preview */}
            <div className="rounded-xl overflow-hidden bg-white/5 border border-white/10 p-6 flex flex-col space-y-6">
              <div className="aspect-video bg-gradient-to-br from-blue-600/20 to-cyan-600/20 rounded-lg flex items-center justify-center">
                <Calendar className="h-16 w-16 text-blue-400" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-bold text-white">Calendar</h4>
                <p className="text-sm text-gray-400">See everything you have scheduled on a calendar, across all platforms.</p>
              </div>
            </div>
          </div>
        </div>
      </section>


            {/* Working now / Coming soon */}
      <section className="w-full py-20 bg-background border-t border-border/50">
        <div className="container px-6">
          <div className="max-w-4xl mx-auto space-y-10">
            <div className="text-center space-y-3">
              <h2 className="text-4xl font-bold font-heading">Where Chiyu is today</h2>
              <p className="text-muted-foreground">Chiyu is in free beta. Here is what works and what is next.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-border/60 p-6 space-y-3">
                <h3 className="text-xl font-bold font-heading">Working now</h3>
                <ul className="space-y-2 text-muted-foreground list-disc pl-5">
                  <li>Schedule or post now to 8 platforms</li>
                  <li>Per-platform checks for text, image and video</li>
                  <li>Calendar and media library</li>
                  <li>Caption library and hashtag sets</li>
                  <li>Analytics with AI tips, plus a trends page</li>
                  <li>Link in bio page</li>
                  <li>Multiple workspaces</li>
                  <li>Connect Claude to schedule and manage posts</li>
                </ul>
              </div>
              <div className="rounded-2xl border border-dashed border-border p-6 space-y-3">
                <h3 className="text-xl font-bold font-heading">Coming soon</h3>
                <ul className="space-y-2 text-muted-foreground list-disc pl-5">
                  <li>AI caption writer</li>
                  <li>Drag-and-drop calendar</li>
                  <li>Bulk upload</li>
                  <li>Team members, roles and approvals</li>
                  <li>Multi-image carousels</li>
                  <li>LinkedIn article posts</li>
                  <li>X (Twitter)</li>
                  <li>Schedule blog articles to your own website</li>
                </ul>
              </div>
            </div>
            <p className="text-center text-muted-foreground">
              Missing something you need? Message me on Threads at @letscodewithart. Beta testers shape what gets built first.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="w-full py-20 md:py-32 bg-secondary/5">
        <div className="container px-6">
          <div className="max-w-3xl mx-auto space-y-12">
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-bold font-heading">Frequently Asked Questions</h2>
              <p className="text-muted-foreground">Everything you need to know about Chiyu.</p>
            </div>

            <div className="w-full divide-y divide-border/50">
              <div className="py-6 space-y-2">
                <h3 className="text-left font-semibold text-lg">Which social media platforms are supported?</h3>
                <p className="text-muted-foreground">
                  Chiyu publishes directly to Instagram (posts and Reels), YouTube (videos and Shorts), TikTok, Threads, Facebook, LinkedIn, Pinterest and Bluesky. Each platform only offers what it really supports. For example, TikTok takes video only and Instagram needs an image or video. X is not supported yet.
                </p>
              </div>
              <div className="py-6 space-y-2">
                <h3 className="text-left font-semibold text-lg">Does Chiyu write captions with AI?</h3>
                <p className="text-muted-foreground">
                  Today, AI in Chiyu gives you tips based on your analytics. An AI caption writer is on the way (see Coming soon above). You can also connect Claude to Chiyu and have it draft and schedule posts for you.
                </p>
              </div>
              <div className="py-6 space-y-2">
                <h3 className="text-left font-semibold text-lg">Is my account data secure?</h3>
                <p className="text-muted-foreground">
                  Security is our baseline. We never ask for your main social media passwords. Most connections use OAuth, so you authorize Chiyu through the official platforms (Instagram, Google, TikTok, LinkedIn and more). Bluesky uses an app password you can create just for Chiyu. You can revoke access at any time from the platform settings.
                </p>
              </div>
              <div className="py-6 space-y-2">
                <h3 className="text-left font-semibold text-lg">Can I manage a team with Chiyu?</h3>
                <p className="text-muted-foreground">
                  You can create separate workspaces, for example one per brand or client, and switch between them. Team members, approvals and roles are coming soon.
                </p>
              </div>
              <div className="py-6 space-y-2">
                <h3 className="text-left font-semibold text-lg">Is it free? Why a beta?</h3>
                <p className="text-muted-foreground">
                  Chiyu is in free beta while I test it with real creators. You can sign up now. If something breaks or is missing, message me on Threads at @letscodewithart and I will fix it.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="w-full py-20 bg-background border-t border-border/50">
        <div className="container px-6">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold font-heading text-foreground">
              Ready to take the engine for a spin?
            </h2>
            <p className="text-xl text-muted-foreground">
              Stop fighting the algorithm and start mastering your distribution. Chiyu is in free beta. Sign up, connect an account, and tell me what breaks.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup">
                <Button size="lg" className="rounded-full bg-primary text-primary-foreground text-sm md:text-base px-8 h-12 font-bold tracking-tight transition-all hover:scale-105 active:scale-95 border-0">
                  Join the free beta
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
