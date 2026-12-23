import type { Metadata, Viewport } from 'next'
import { Fredoka, Nunito } from 'next/font/google'
import './globals.css'
import { NavBar } from '@/components/NavBar'
import { siteUrl } from '@/lib/site'

const fredoka = Fredoka({ subsets: ['latin'], variable: '--font-fredoka' })
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' })

const description = 'A fun way for kids to learn the stars: flip cards, quizzes and games for all 88 constellations, plus a map of tonight’s sky.'
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Star Explorer | Learn the Stars', template: '%s | Star Explorer' },
  description,
  openGraph: { title: 'Star Explorer | Learn the Stars', description, siteName: 'Star Explorer', type: 'website' },
}
export const viewport: Viewport = { themeColor: '#070c20' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fredoka.variable} ${nunito.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <NavBar />
        <main className="flex-1">{children}</main>
        <footer className="mt-16 border-t border-white/10 px-4 py-6 text-center text-sm text-white/60">
          <p>Star Explorer. Star positions from the <a className="underline hover:text-white" href="https://github.com/ofrohn/d3-celestial">d3-celestial</a> catalogue by Olaf Frohn.</p>
          <p className="mt-1">Love maps too? Try <a className="underline hover:text-white" href="https://flag-explorer.org/">Flag Explorer</a>.</p>
        </footer>
      </body>
    </html>
  )
}
