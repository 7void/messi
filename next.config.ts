import type { NextConfig } from 'next'
const config: NextConfig = {
  devIndicators: false,
  reactStrictMode: true,
  turbopack: { root: process.cwd() },
  images: { deviceSizes: [960, 1920], formats: ['image/webp'], qualities: [80, 90] },
}
export default config
