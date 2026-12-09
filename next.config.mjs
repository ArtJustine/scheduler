/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  typescript: {
    // Do not allow production builds with type errors
    ignoreBuildErrors: false,
  },
  // 301 for blog posts whose slug changed
  async redirects() {
    return [
      {
        source: '/blog/my-facebook-group-was-dying-then-i-stopped-being-the-expert',
        destination: '/blog/facebook-group-engagement-stop-being-the-expert',
        permanent: true,
      },
      {
        source: '/blog/your-social-calendar-is-now-a-geo-asset-most-founders-haven-t-figured-that-out-yet',
        destination: '/blog/social-calendar-geo-asset',
        permanent: true,
      },
      {
        source: '/blog/google-graveyard-why-small-creators-are-migrating-to-social-seo',
        destination: '/blog/social-seo-for-small-creators',
        permanent: true,
      },
      {
        source: '/blog/visibility-without-clicks-why-seo-is-dying-for-the-creator-founder',
        destination: '/blog/visibility-without-clicks',
        permanent: true,
      },
      {
        source: '/blog/why-you-should-stop-scripting-your-tiktoks-and-start-recording-the-silence',
        destination: '/blog/stop-scripting-tiktoks',
        permanent: true,
      },
      {
        source: '/blog/why-your-content-marketing-isn-t-working-and-how-to-fix-it',
        destination: '/blog/content-marketing-not-working',
        permanent: true,
      },
      {
        source: '/blog/geo-strategy-why-high-signal-content',
        destination: '/blog/high-signal-content-ai-search',
        permanent: true,
      },
      {
        source: '/blog/why-high-signal-content-is-the-only-way-to-rank-in-the-ai-era',
        destination: '/blog/high-signal-content-ai-search',
        permanent: true,
      },
    ]
  },
  // Add conservative security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'same-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default nextConfig