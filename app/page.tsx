import Link from 'next/link'
import { CollectionGrid } from '@/components/CollectionGrid'
import { Figure } from '@/components/Figure'
import { HomeStats } from '@/components/HomeStats'
import { SisterCard } from '@/components/SisterSite'

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      <section className="grid items-center gap-6 py-8 md:grid-cols-2 md:py-12">
        <div>
          <h1 className="text-5xl leading-none sm:text-7xl">Learn the stars</h1>
          <p className="mt-5 max-w-md text-lg text-white/80">Meet all 88 constellations and the brightest stars, then go outside and find them for real.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/learn/famous" className="btn-gold text-lg">Start learning</Link>
            <Link href="/sky" className="btn-quiet text-lg">See tonight’s sky</Link>
          </div>
        </div>
        <figure className="mx-auto w-full max-w-md">
          <Figure id="Ori" draw label="The constellation Orion, drawn from real star positions" className="aspect-square w-full" />
          <figcaption className="text-center text-sm text-white/70">Orion, the Hunter. Can you spot his belt?</figcaption>
        </figure>
      </section>
      <HomeStats />
      <SisterCard />
      <section className="mt-12">
        <h2 className="mb-1 text-3xl">Explore the sky</h2>
        <p className="mb-5 text-white/75">Seasons are for the northern half of the world. In the south, winter stars shine in summer!</p>
        <CollectionGrid mode="learn" />
      </section>
      <section className="mt-12 grid gap-4 sm:grid-cols-3">
        {[
          ['/games/connect', 'Connect the Stars', 'Draw constellations by joining the dots from memory.', 'Cas'],
          ['/challenges', 'Daily Challenge', 'Five new questions every day. Keep your streak going!', 'Cyg'],
          ['/quiz/famous', 'Take a Quiz', 'See how many famous constellations you know.', 'Leo'],
        ].map(([href, title, text, fig]) => (
          <Link key={href} href={href} className="panel flex items-center gap-4 p-5 transition hover:border-gold">
            <Figure id={fig} label="" field={false} lineColour="#ffd84a" className="size-20 shrink-0" />
            <span><span className="block font-display text-xl">{title}</span><span className="text-sm text-white/75">{text}</span></span>
          </Link>
        ))}
      </section>
    </div>
  )
}
