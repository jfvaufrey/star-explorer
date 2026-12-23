'use client'
import Link from 'next/link'
import { useStore } from '@/lib/store'
import { Figure } from './Figure'

const games = [
  { id: 'connect', name: 'Connect the Stars', text: 'Look at the shape, then draw it again from memory.', fig: 'Cas', color: '#ffd84a' },
  { id: 'match', name: 'Star Match', text: 'Flip the cards and pair each shape with its name.', fig: 'Gem', color: '#8ecbff' },
  { id: 'speed', name: 'Speed Round', text: 'Name as many constellations as you can in 60 seconds.', fig: 'Aql', color: '#ff9d5c' },
  { id: 'star-dash', name: 'Star Dash', text: 'Which constellation is that bright star in? 60 seconds!', fig: 'CMa', color: '#e2a4ff' },
]
export function GameList() {
  const { profile } = useStore()
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {games.map(g => (
        <li key={g.id}>
          <Link href={`/games/${g.id}`} className="panel flex h-full items-center gap-4 p-5 transition hover:border-gold">
            <Figure id={g.fig} label="" lineColour={g.color} className="size-28 shrink-0 rounded-2xl bg-navy-950" />
            <span>
              <span className="block font-display text-2xl" style={{ color: g.color }}>{g.name}</span>
              <span className="text-white/80">{g.text}</span>
              {profile.best[g.id] ? <span className="mt-1 block text-sm font-bold text-gold">Your best: {profile.best[g.id]} points</span> : null}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
