import type { Metadata } from 'next'
import { SkyLoader } from '@/components/SkyLoader'

export const metadata: Metadata = { title: 'Tonight’s Sky', description: 'See which constellations are up tonight and where to look for them.' }
export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-4xl">Tonight’s Sky</h1>
      <p className="mt-1 mb-6 max-w-2xl text-white/80">This circle is the whole sky above you. The middle is straight up and the edge is the horizon. Tap a constellation to find out where to look.</p>
      <SkyLoader />
    </div>
  )
}
