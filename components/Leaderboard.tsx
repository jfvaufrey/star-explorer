'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useStore, type Score } from '@/lib/store'
import { cleanName, MODES, type WorldScore } from '@/lib/world'

export function Leaderboard() {
  const { scores, player, sharing } = useStore()
  const [where, setWhere] = useState<'world' | 'here'>('world')
  const [mode, setMode] = useState('')
  const [retry, setRetry] = useState(0)
  const [world, setWorld] = useState<{ key: string; rows: WorldScore[] | null } | null>(null)
  const key = `${mode}#${retry}`

  useEffect(() => {
    if (where !== 'world') return
    let stale = false
    fetch(`/api/leaderboard?mode=${encodeURIComponent(mode)}`)
      .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(rows => { if (!stale) setWorld({ key, rows }) }, () => { if (!stale) setWorld({ key, rows: null }) })
    return () => { stale = true }
  }, [where, mode, key])

  // Scores are stored best first, so the first one per player is their best.
  const seen = new Set<string>()
  const here = scores.filter(s => !mode || s.mode === mode).filter(s => {
    const k = s.name.toLowerCase()
    return seen.has(k) ? false : (seen.add(k), true)
  }).slice(0, 20)
  const loading = where === 'world' && world?.key !== key
  const rows: Score[] | null = where === 'here' ? here : (world?.rows ?? null)
  const openDialog = () => (document.getElementById('player-dialog') as HTMLDialogElement | null)?.showModal()

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-4xl">Leaderboard</h1>
      <p className="mt-1 mb-5 text-white/75">{where === 'world' ? 'The best explorers from everywhere.' : 'Best score of each player on this device.'}</p>
      <div className="mb-4 grid grid-cols-2 gap-2">
        {([['world', 'Worldwide'], ['here', 'This device']] as const).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={where === id} onClick={() => setWhere(id)} className={where === id ? 'btn-gold' : 'btn-quiet'}>{label}</button>
        ))}
      </div>
      <label className="mb-4 flex items-center gap-3 font-bold">Show
        <select value={mode} onChange={e => setMode(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-white/20 bg-navy-950 px-3 py-2">
          <option value="">Everything</option>
          {Object.keys(MODES).map(m => <option key={m}>{m}</option>)}
        </select>
      </label>
      {where === 'world' && (!sharing || !cleanName(player)) && (
        <div className="panel mb-4 flex flex-col items-center gap-3 p-4 text-center sm:flex-row sm:text-left">
          <p className="flex-1">{sharing ? 'Your name has something we can’t show here. Try letters and a few numbers.' : 'Want to be on this board? Pick a nickname and turn on sharing. Your next scores will count.'}</p>
          <button type="button" onClick={openDialog} className="btn-gold">Join the board</button>
        </div>
      )}
      <div aria-live="polite">
        {loading ? <p className="p-8 text-center text-white/75">Loading scores…</p>
          : rows === null ? (
            <div className="panel p-8 text-center"><p className="mb-5 text-lg">We can’t reach the worldwide scores right now.</p><button type="button" onClick={() => setRetry(retry + 1)} className="btn-gold">Try again</button></div>
          ) : rows.length === 0 ? (
            <div className="panel p-8 text-center"><p className="mb-5 text-lg">No scores yet. Will you be the first?</p><Link href="/quiz/famous" className="btn-gold">Take a quiz</Link></div>
          ) : (
            <ol className="grid gap-2">
              {rows.map((s, i) => (
                <li key={s.name + i} className={`panel flex items-center gap-4 px-4 py-3 ${s.name.toLowerCase() === (player || 'Guest').toLowerCase() ? 'border-gold/60' : ''}`}>
                  <span className="w-8 font-display text-2xl text-gold">{i + 1}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-bold">{s.name}</span><span className="text-sm text-white/70">{s.mode}, {s.date}</span></span>
                  <span className="font-display text-2xl">{s.score}</span>
                </li>
              ))}
            </ol>
          )}
      </div>
    </div>
  )
}
