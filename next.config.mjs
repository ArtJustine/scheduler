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