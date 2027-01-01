import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Fredoka, Nunito } from 'next/font/google'
import Link from 'next/link'
import './globals.css'
import { NavBar } from '@/components/NavBar'
import { SISTER } from '@/components/SisterSite'
import { moveScript } from '@/lib/move'
import { siteUrl } from '@/lib/site'

const fredoka = Fredoka({ subsets: ['latin'], variable: '--font-fredoka' })
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' })

const description = 'A fun way for kids to learn the stars: flip cards, quizzes and games for all 88 constellations, plus a map of tonight’s sky.'
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Star Explorer | Learn the Stars', template: '%s | Star Explorer' },
  description,
  alternates: { canonical: './' },
  openGraph: { title: 'Star Explorer | Learn the Stars', description, siteName: 'Star Explorer', type: 'website' },
}
export const viewport: Viewport = { themeColor: '#070c20' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fredoka.variable} ${nunito.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <script dangerouslySetInnerHTML={{ __html: moveScript }} />
        <NavBar />
        <main className="flex-1">{children}</main>
        <footer className="mt-16 border-t border-white/10 px-4 py-6 text-center text-sm text-white/60">
          <p className="mb-5"><a className="btn-quiet inline-block text-base text-white" href={SISTER.url}>🌍 Visit our sister site, {SISTER.name}</a></p>
          <p>Star Explorer. Star positions from the <a className="underline hover:text-white" href="https://github.com/ofrohn/d3-celestial">d3-celestial</a> catalogue by Olaf Frohn.</p>
          <p className="mt-2"><Link className="inline-block p-2 underline hover:text-white" href="/privacy">Privacy</Link></p>
        </footer>
        <Analytics />
      </body>
    </html>
  )
}
