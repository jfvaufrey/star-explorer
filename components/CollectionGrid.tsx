'use client'
import Link from 'next/link'
import { collections, lessonsOf } from '@/data/collections'
import { useStore } from '@/lib/store'
import { Figure } from './Figure'

export function CollectionGrid({ mode, current }: { mode: 'learn' | 'quiz'; current?: string }) {
  const { profile } = useStore()
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {collections.filter(c => c.id !== current).map(c => {
        const total = lessonsOf(c).length
        const done = lessonsOf(c).filter((_, i) => profile.lessons[`${c.id}:${i}`]).length
        return (
          <li key={c.id}>
            <Link href={`/${mode}/${c.id}`} className="panel flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:border-gold">
              <Figure id={c.cover} label="" lineColour={c.color} className="aspect-[4/3] w-full bg-navy-950" />
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-lg leading-tight" style={{ color: c.color }}>{c.name}</h3>
                <p className="mt-1 text-sm text-white/75">{c.blurb}</p>
                <p className="mt-auto pt-3 text-xs font-bold text-white/60">{c.items.length} {c.kind === 'star' ? 'stars' : 'constellations'}{done > 0 && ` · ${done}/${total} done`}</p>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
