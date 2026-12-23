'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useStore } from '@/lib/store'

export function Leaderboard() {
  const { scores, player } = useStore()
  const [mode, setMode] = useState('')
  const modes = [...new Set(scores.map(s => s.mode))].sort()
  // Scores are stored best first, so the first one per player is their best.
  const seen = new Set<string>()
  const rows = scores.filter(s => !mode || s.mode === mode).filter(s => {
    const k = s.name.toLowerCase()
    return seen.has(k) ? false : (seen.add(k), true)
  }).slice(0, 20)
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-4xl">Leaderboard</h1>
      <p className="mt-1 mb-5 text-white/75">Best score of each player on this device.</p>
      {scores.length === 0 ? (
        <div className="panel p-8 text-center"><p className="mb-5 text-lg">No scores yet. Will you be the first?</p><Link href="/quiz/famous" className="btn-gold">Take a quiz</Link></div>
      ) : (
        <>
          <label className="mb-4 flex items-center gap-3 font-bold">Show
            <select value={mode} onChange={e => setMode(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-white/20 bg-navy-950 px-3 py-2">
              <option value="">Everything</option>
              {modes.map(m => <option key={m}>{m}</option>)}
            </select>
          </label>
          <ol className="grid gap-2">
            {rows.map((s, i) => (
              <li key={s.name + i} className={`panel flex items-center gap-4 px-4 py-3 ${s.name === (player || 'Guest') ? 'border-gold/60' : ''}`}>
                <span className="w-8 font-display text-2xl text-gold">{i + 1}</span>
                <span className="min-w-0 flex-1"><span className="block truncate font-bold">{s.name}</span><span className="text-sm text-white/70">{s.mode}, {s.date}</span></span>
                <span className="font-display text-2xl">{s.score}</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  )
}
