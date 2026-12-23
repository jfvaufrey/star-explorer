'use client'
import Link from 'next/link'
import { currentStreak, BADGES, useStore, useToday } from '@/lib/store'
import { getItem } from '@/lib/sky'
import { Figure } from './Figure'

export function HomeStats() {
  const { player, profile } = useStore()
  const today = useToday()
  const learned = profile.learned.map(getItem).sort((a, b) => a.name.localeCompare(b.name))
  const cons = learned.filter(i => i.kind === 'constellation').length
  const streak = today ? currentStreak(profile, today) : 0
  return (
    <section aria-label="Your progress" className="panel p-5">
      {player && <p className="mb-3 font-display text-xl text-gold">Welcome back, {player}!</p>}
      <dl className="grid grid-cols-2 gap-4 text-center sm:grid-cols-4">
        {[
          ['Constellations', `${cons} / 88`],
          ['Bright stars', `${learned.length - cons} / 24`],
          ['Day streak', streak],
          ['Badges', `${profile.badges.length} / ${BADGES.length}`],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col-reverse"><dt className="text-sm text-white/70">{k}</dt><dd className="font-display text-3xl text-gold">{v}</dd></div>
        ))}
      </dl>
      {learned.length > 0 && (
        <details className="mt-4 border-t border-white/10 pt-4">
          <summary className="font-bold">Show what I have learned</summary>
          <ul className="mt-4 grid max-h-96 grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-5 lg:grid-cols-8">
            {learned.map(i => (
              <li key={i.id} className="text-center text-sm font-bold">
                <Figure id={i.con.id} star={i.kind === 'star' ? i.name : undefined} field={false} label="" className="aspect-square w-full rounded-xl bg-navy-950" />
                {i.name}
              </li>
            ))}
          </ul>
        </details>
      )}
      {learned.length === 0 && <p className="mt-4 text-center text-sm text-white/70">Finish <Link href="/learn/famous" className="text-gold underline">your first lesson</Link> to start your collection.</p>}
    </section>
  )
}
