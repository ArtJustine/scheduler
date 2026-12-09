import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Clock, Sparkles, CalendarCheck, TrendingUp } from "lucide-react"

/**
 * Illustrated creator (no stock photo). Flat style in the Chiyu blue.
 */
function CreatorIllustration() {
  return (
    <svg
      viewBox="0 0 400 500"
      role="img"
      aria-label="Illustration of a creator smiling at their phone while Chiyu schedules their posts"
      className="h-full w-full"
    >
      <defs>
        <linearGradient id="cs-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#dbe8fd" />
          <stop offset="55%" stopColor="#9fc2f7" />
          <stop offset="100%" stopColor="#5f98ee" />
        </linearGradient>
        <linearGradient id="cs-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e6efff" />
        </linearGradient>
        <linearGradient id="cs-hoodie" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0b1220" />
        </linearGradient>
        <clipPath id="cs-clip">
          <rect width="400" height="500" rx="36" />
        </clipPath>
      </defs>

      <g clipPath="url(#cs-clip)">
        <rect width="400" height="500" fill="url(#cs-bg)" />
        {/* soft shapes */}
        <circle cx="330" cy="90" r="120" fill="#ffffff" opacity="0.22" />
        <circle cx="40" cy="420" r="150" fill="#ffffff" opacity="0.14" />
        <circle cx="70" cy="110" r="8" fill="#ffffff" opacity="0.7" />
        <circle cx="350" cy="250" r="5" fill="#ffffff" opacity="0.7" />
        <circle cx="300" cy="170" r="4" fill="#ffffff" opacity="0.6" />

        {/* desk */}
        <rect x="0" y="448" width="400" height="60" fill="#0b1220" opacity="0.12" />

        {/* shoulders + hoodie */}
        <path
          d="M40 520 C40 400 90 340 150 322 L250 322 C310 340 360 400 360 520 Z"
          fill="url(#cs-hoodie)"
        />
        {/* hood collar */}
        <path
          d="M146 322 C160 368 240 368 254 322 C238 334 162 334 146 322 Z"
          fill="#334155"
        />
        {/* hoodie strings */}
        <path d="M184 356 L180 410" stroke="#94b8f5" strokeWidth="4" strokeLinecap="round" />
        <path d="M216 356 L220 410" stroke="#94b8f5" strokeWidth="4" strokeLinecap="round" />
        <circle cx="180" cy="412" r="4" fill="#94b8f5" />
        <circle cx="220" cy="412" r="4" fill="#94b8f5" />

        {/* neck */}
        <path d="M176 270 L224 270 L226 326 C210 340 190 340 174 326 Z" fill="#e9b996" />

        {/* head */}
        <ellipse cx="200" cy="205" rx="66" ry="74" fill="#f6cfae" />
        {/* ears */}
        <ellipse cx="134" cy="212" rx="9" ry="14" fill="#efbf9a" />
        <ellipse cx="266" cy="212" rx="9" ry="14" fill="#efbf9a" />

        {/* hair */}
        <path
          d="M130 205 C122 120 170 84 214 90 C262 96 288 140 270 214 C262 170 244 146 214 140 C180 150 150 156 130 205 Z"
          fill="#141528"
        />
        {/* top bun */}
        <circle cx="206" cy="78" r="26" fill="#141528" />
        <path d="M182 92 C196 102 218 102 232 92" stroke="#2b2d52" strokeWidth="5" fill="none" strokeLinecap="round" />

        {/* headphones */}
        <path
          d="M128 214 C118 116 176 70 214 74 C256 78 292 124 274 214"
          stroke="#6ba3f2"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
        />
        <rect x="114" y="196" width="26" height="50" rx="13" fill="#6ba3f2" />
        <rect x="260" y="196" width="26" height="50" rx="13" fill="#6ba3f2" />
        <rect x="120" y="204" width="12" height="34" rx="6" fill="#4f86d8" />
        <rect x="268" y="204" width="12" height="34" rx="6" fill="#4f86d8" />

        {/* face: eyes looking down, soft smile */}
        <path d="M168 214 Q178 222 188 214" stroke="#141528" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M212 214 Q222 222 232 214" stroke="#141528" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M166 202 Q178 196 190 202" stroke="#141528" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M210 202 Q222 196 234 202" stroke="#141528" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M194 240 Q200 244 206 240" stroke="#d99a7a" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M182 258 Q200 274 218 258" stroke="#b5524a" strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="160" cy="244" r="11" fill="#f4a3a0" opacity="0.45" />
        <circle cx="240" cy="244" r="11" fill="#f4a3a0" opacity="0.45" />

        {/* left arm (resting) */}
        <path d="M70 520 C60 470 84 410 112 380" stroke="url(#cs-hoodie)" strokeWidth="58" strokeLinecap="round" fill="none" />

        {/* right arm holding phone */}
        <path d="M330 470 C340 410 316 380 276 372" stroke="#0f172a" strokeWidth="56" strokeLinecap="round" fill="none" />

        {/* phone */}
        <g transform="rotate(-10 236 392)">
          <rect x="196" y="330" width="84" height="138" rx="16" fill="#0b1220" />
          <rect x="202" y="336" width="72" height="126" rx="11" fill="url(#cs-screen)" />
          {/* mini calendar on screen */}
          <rect x="210" y="346" width="40" height="7" rx="3.5" fill="#0b1220" opacity="0.8" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={210 + c * 15}
                y={364 + r * 15}
                width="11"
                height="11"
                rx="3"
                fill={r === 1 && c === 2 ? "#6ba3f2" : "#dbe8fd"}
              />
            ))
          )}
          <rect x="210" y="414" width="56" height="9" rx="4.5" fill="#bcd6fb" />
          <rect x="210" y="429" width="38" height="9" rx="4.5" fill="#dbe8fd" />
          <rect x="210" y="444" width="56" height="12" rx="6" fill="#6ba3f2" />
        </g>

        {/* hand over phone */}
        <ellipse cx="282" cy="402" rx="16" ry="22" fill="#f6cfae" transform="rotate(-10 282 402)" />
        <rect x="258" y="394" width="30" height="11" rx="5.5" fill="#f6cfae" transform="rotate(-18 273 400)" />
        <rect x="258" y="410" width="30" height="11" rx="5.5" fill="#f1c39f" transform="rotate(-18 273 416)" />
        <circle cx="266" cy="386" r="7" fill="#f6cfae" />
      </g>
    </svg>
  )
}

function SparkLine() {
  return (
    <svg viewBox="0 0 220 70" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="cs-line-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6ba3f2" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#6ba3f2" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 58 L0 56 C18 54 24 40 42 42 C60 44 66 26 86 28 C106 30 112 16 132 18 C152 20 160 32 178 20 C194 10 206 8 220 4 L220 70 L0 70 Z" fill="url(#cs-line-fill)" />
      <path d="M0 56 C18 54 24 40 42 42 C60 44 66 26 86 28 C106 30 112 16 132 18 C152 20 160 32 178 20 C194 10 206 8 220 4" fill="none" stroke="#4f86d8" strokeWidth="3" strokeLinecap="round" />
      <circle cx="220" cy="4" r="4" fill="#4f86d8" />
    </svg>
  )
}

export function DashboardShowcase() {
  const platforms = [
    { src: "/instagram.webp", alt: "Instagram" },
    { src: "/tiktok.webp", alt: "TikTok" },
    { src: "/youtube.webp", alt: "YouTube" },
    { src: "/linkedin.webp", alt: "LinkedIn" },
  ]

  return (
    <section
      aria-labelledby="showcase-heading"
      className="relative w-full !px-4 sm:!px-6 md:!px-10 !py-0 bg-background"
    >
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] md:rounded-[3rem] bg-black border border-white/10 px-6 py-16 md:px-12 md:py-24">
        {/* brand glow */}
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-primary/25 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-sky-400/10 blur-[100px]" />

        <div className="relative z-10 mx-auto max-w-3xl text-center space-y-5">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
            <CalendarCheck className="h-3.5 w-3.5" /> Your whole week, one screen
          </p>
          <h2
            id="showcase-heading"
            className="text-4xl md:text-6xl font-extrabold font-heading tracking-tight text-white leading-[1.05]"
          >
            Plan it once. <span className="text-primary italic">Chiyu</span> posts it everywhere.
          </h2>
          <p className="text-base md:text-xl text-slate-400 leading-relaxed">
            See what is going out, how it is doing and what to post next. No more jumping between eight apps.
          </p>
          <div className="pt-2">
            <Link href="/signup">
              <Button
                size="lg"
                className="rounded-full bg-primary text-primary-foreground text-sm md:text-base px-8 h-12 font-bold tracking-tight transition-all hover:scale-105 active:scale-95 border-0"
              >
                Join the free beta
              </Button>
            </Link>
          </div>
        </div>

        {/* Stage */}
        <div className="relative z-10 mx-auto mt-14 md:mt-20 w-full max-w-[340px] sm:max-w-[440px] md:max-w-[520px]">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] shadow-[0_30px_90px_rgba(107,163,242,0.25)]">
            <CreatorIllustration />
          </div>

          {/* Card: engagement trend */}
          <div
            className="absolute -left-4 -top-6 w-[58%] md:-left-24 md:-top-10 md:w-[60%] rounded-2xl bg-white p-3 md:p-4 shadow-[0_20px_50px_rgba(0,0,0,0.35)] animate-float"
            style={{ animationDelay: "0.2s" }}
          >
            <p className="text-xs md:text-sm font-bold text-slate-900">Engagement trend</p>
            <div className="mt-2 h-10 md:h-14">
              <SparkLine />
            </div>
            <div className="mt-1 flex items-center justify-between text-[10px] md:text-xs font-semibold text-slate-500">
              <span>Last 7 days</span>
              <span className="inline-flex items-center gap-1 text-emerald-600">
                <TrendingUp className="h-3 w-3" /> +24%
              </span>
            </div>
          </div>

          {/* Pill: best time */}
          <div
            className="absolute left-[36%] top-[22%] md:left-[22%] md:top-[19%] inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-sky-300 px-3 py-1.5 md:px-4 md:py-2 text-[11px] md:text-sm font-bold text-slate-900 shadow-[0_12px_30px_rgba(107,163,242,0.45)] animate-float"
            style={{ animationDelay: "0.9s" }}
          >
            <Clock className="h-3.5 w-3.5 md:h-4 md:w-4" /> Best time 6:30 PM
          </div>

          {/* Card: insight */}
          <div
            className="absolute -right-3 bottom-[36%] w-[54%] md:-right-24 md:bottom-[22%] md:w-[52%] rounded-2xl bg-white p-3 md:p-4 shadow-[0_20px_50px_rgba(0,0,0,0.35)] animate-float"
            style={{ animationDelay: "0.5s" }}
          >
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 md:h-9 md:w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Sparkles className="h-4 w-4 md:h-5 md:w-5" />
              </span>
              <p className="text-xs md:text-sm font-bold leading-tight text-slate-900">
                Tip from your
                <br />
                analytics
              </p>
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="h-2 md:h-2.5 w-full rounded-full bg-gradient-to-r from-blue-200 to-violet-200" />
              <div className="h-2 md:h-2.5 w-3/4 rounded-full bg-gradient-to-r from-blue-200 to-violet-200" />
            </div>
            <div className="mt-3 flex justify-end">
              <span className="rounded-full border border-slate-200 px-3 py-1 text-[10px] md:text-xs font-semibold text-slate-900">
                See tip
              </span>
            </div>
          </div>

          {/* Pill: scheduled count + platforms */}
          <div
            className="absolute -bottom-6 left-[6%] md:-bottom-8 md:left-[4%] flex items-center gap-3 rounded-full bg-white pl-4 pr-2 py-2 shadow-[0_20px_50px_rgba(0,0,0,0.35)] animate-float"
            style={{ animationDelay: "1.4s" }}
          >
            <div className="leading-tight">
              <p className="text-[10px] md:text-xs font-semibold text-slate-500">Scheduled</p>
              <p className="text-sm md:text-lg font-extrabold text-slate-900">128 posts</p>
            </div>
            <div className="flex -space-x-2">
              {platforms.map((p) => (
                <span
                  key={p.alt}
                  className="flex h-7 w-7 md:h-9 md:w-9 items-center justify-center rounded-full border-2 border-white bg-white shadow"
                >
                  <img src={p.src} alt={p.alt} className="h-4 w-4 md:h-5 md:w-5 object-contain" />
                </span>
              ))}
            </div>
          </div>
        </div>

        <p className="relative z-10 mt-14 text-center text-xs text-slate-500">Sample data for illustration.</p>
      </div>
    </section>
  )
}
