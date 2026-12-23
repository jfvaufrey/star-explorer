'use client'
import { useRef, useState } from 'react'
import { meaningInSentence } from '@/data/constellations'
import { figureOf, getItem } from '@/lib/sky'
import { finishGame } from '@/lib/store'
import { radius, Star } from './Figure'
import { GameEnd } from './GameEnd'

// From easy to tricky
const LEVELS = ['Cru', 'Cas', 'Crv', 'CrB', 'Lyr', 'UMi', 'Cyg', 'Leo']
const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`)

export function ConnectGame() {
  const [level, setLevel] = useState(0)
  const [phase, setPhase] = useState<'look' | 'draw' | 'solved' | 'end'>('look')
  const [made, setMade] = useState<string[]>([])
  const [from, setFrom] = useState<number | null>(null)
  const [peek, setPeek] = useState(false)
  const [miss, setMiss] = useState(0)
  const [levelMiss, setLevelMiss] = useState(0)
  const [points, setPoints] = useState(0)
  const [say, setSay] = useState('')
  const svg = useRef<SVGSVGElement>(null)

  const id = LEVELS[level]
  const f = figureOf(id)
  const item = getItem(id)
  const all = f.edges.map(([a, b]) => key(a, b))

  const begin = (n: number) => { setLevel(n); setPhase('look'); setMade([]); setFrom(null); setPeek(false); setLevelMiss(0); setSay('') }

  const tap = (i: number) => {
    if (phase !== 'draw') return
    if (from === null || from === i) { setFrom(from === i ? null : i); setSay(''); return }
    const k = key(from, i)
    if (!all.includes(k)) {
      setMiss(miss + 1); setLevelMiss(levelMiss + 1); setFrom(i)
      setSay('No line there. Try another star, or peek!')
      return
    }
    const next = made.includes(k) ? made : [...made, k]
    setMade(next); setFrom(i); setSay('')
    if (next.length === all.length) {
      const total = points + Math.max(50, 200 - levelMiss * 25)
      setPoints(total); setPhase('solved'); setFrom(null)
      if (level + 1 === LEVELS.length) finishGame('connect', 'Connect the Stars', total, ['connect'])
    }
  }
  // Tapping anywhere near a star counts, so small stars are easy to hit.
  const onTap = (e: React.MouseEvent) => {
    const box = svg.current!.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * 100, y = ((e.clientY - box.top) / box.height) * 100
    const [best, d] = f.dots.reduce<[number, number]>((m, p, i) => { const q = Math.hypot(p[0] - x, p[1] - y); return q < m[1] ? [i, q] : m }, [-1, 9])
    if (d < 9) tap(best)
  }

  if (phase === 'end') return (
    <div className="px-4 py-12"><GameEnd title="Sky complete!" text={`You drew all ${LEVELS.length} constellations with ${miss} ${miss === 1 ? 'slip' : 'slips'}, for ${points} points.`} onAgain={() => { setPoints(0); setMiss(0); begin(0) }} /></div>
  )
  const ghost = phase === 'look' || peek
  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <div className="mb-3 flex items-baseline justify-between">
        <h1 className="text-3xl">Connect the Stars</h1>
        <p className="font-bold text-gold">{level + 1} of {LEVELS.length}</p>
      </div>
      <p className="mb-3 min-h-14 text-lg" aria-live="polite">
        {phase === 'look' && <>This is <strong className="text-gold">{item.name}</strong>, {meaningInSentence(item.con)}. Remember the shape!</>}
        {phase === 'draw' && (say || (from === null ? 'Tap a star to start, then tap the next one.' : 'Now tap the star it joins to.'))}
        {phase === 'solved' && <><strong className="text-gold">You drew {item.name}!</strong> {item.con.fact}</>}
      </p>
      <svg ref={svg} viewBox="0 0 100 100" onClick={onTap} role="group" aria-label={`Stars of ${item.name}`} className={`panel aspect-square w-full touch-manipulation bg-navy-950 ${phase === 'draw' ? 'cursor-pointer' : ''}`}>
        {f.field.map((d, i) => <Star key={i} dot={[d[0], d[1], Math.max(d[2], 4.4), d[3]]} dim />)}
        {f.edges.map(([a, b]) => {
          const on = made.includes(key(a, b))
          if (!on && !ghost) return null
          return <line key={key(a, b)} x1={f.dots[a][0]} y1={f.dots[a][1]} x2={f.dots[b][0]} y2={f.dots[b][1]} stroke={on ? '#ffd84a' : '#8fb4ff'} strokeWidth={on ? 1.2 : 0.8} strokeDasharray={on ? undefined : '2 1.5'} strokeLinecap="round" />
        })}
        {f.dots.map((d, i) => (
          <g key={i} role="button" tabIndex={phase === 'draw' ? 0 : -1} aria-label={`Star ${i + 1}`} aria-pressed={from === i}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i) } }}>
            <circle cx={d[0]} cy={d[1]} r={4.5} fill={from === i ? '#ffd84a33' : 'transparent'} stroke={from === i ? '#ffd84a' : phase === 'draw' ? '#ffffff40' : 'none'} strokeWidth={from === i ? 0.9 : 0.4} />
            <Star dot={radius(d[2]) < 1 ? [d[0], d[1], 3.5, d[3]] : d} />
          </g>
        ))}
      </svg>
      <div className="mt-4 grid gap-3">
        {phase === 'look' && <button type="button" onClick={() => setPhase('draw')} className="btn-gold">Hide the lines, I’m ready</button>}
        {phase === 'draw' && <button type="button" aria-pressed={peek} onClick={() => setPeek(!peek)} className="btn-quiet">{peek ? 'Hide the lines' : 'Peek at the shape'}</button>}
        {phase === 'solved' && <button type="button" autoFocus onClick={() => (level + 1 === LEVELS.length ? setPhase('end') : begin(level + 1))} className="btn-gold">{level + 1 === LEVELS.length ? 'See my score' : 'Next constellation'}</button>}
      </div>
    </div>
  )
}
