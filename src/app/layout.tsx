import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { siteName, siteTitle } from '../data/site'
import 'lenis/dist/lenis.css'
import './globals.css'

const display = localFont({
  src: '../../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2',
  variable: '--display',
})
const body = localFont({
  src: '../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  weight: '200 800',
  variable: '--body',
})
const mono = localFont({
  src: '../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2',
  variable: '--mono',
})
const serif = localFont({
  src: [
    {
      path: '../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2',
      style: 'italic',
    },
    {
      path: '../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2',
      style: 'normal',
    },
  ],
  variable: '--serif',
})
const description =
  'The boy who made the world believe. A photographic journey from Rosario to the last match in Argentina’s number ten.'
export const metadata: Metadata = {
  title: siteTitle,
  description,
  openGraph: {
    title: siteTitle,
    siteName,
    description,
    type: 'website',
    images: [
      {
        url: '/images/more49.webp',
        alt: 'Lionel Messi in Argentina’s number ten shirt. Photograph by Bryan Berlin, CC BY-SA 4.0.',
      },
    ],
  },
  robots: { index: false, follow: false },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      'https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || 'localhost:3000'),
  ),
}
export const viewport: Viewport = { themeColor: '#080808', viewportFit: 'cover' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={[display, body, serif, mono].map((f) => f.variable).join(' ')}>
      <body>{children}</body>
    </html>
  )
}
