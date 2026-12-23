'use client'
import { useEffect, useRef, useState } from 'react'
import { collectionById } from '@/data/collections'
import { shuffle } from '@/lib/quiz'
import { getItem } from '@/lib/sky'
import { finishGame } from '@/lib/store'
import { Figure } from './Figure'
import { GameEnd } from './GameEnd'

interface Tile { con: string; face: 'shape' | 'name' }
const PAIRS = 8
const pointsFor = (moves: number) => Math.max(200, 2000 - Math.max(0, moves - PAIRS) * 75)

export function MatchGame() {
  const [tiles, setTiles] = useState<Tile[]>([])
  const [up, setUp] = useState<number[]>([])
  const [found, setFound] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const start = () => {
    clearTimeout(timer.current)
    const cons = shuffle(collectionById.get('famous')!.items).slice(0, PAIRS)
    setTiles(shuffle(cons.flatMap<Tile>(con => [{ con, face: 'shape' }, { con, face: 'name' }])))
    setUp([]); setFound([]); setMoves(0)
  }
  const flip = (i: number) => {
    if (up.length === 2 || up.includes(i) || found.includes(tiles[i].con)) return
    const next = [...up, i]
    setUp(next)
    if (next.length < 2) return
    const n = moves + 1
    setMoves(n)
    if (tiles[next[0]].con === tiles[next[1]].con) {
      const all = [...found, tiles[i].con]
      setFound(all); setUp([])
      if (all.length === PAIRS) finishGame('match', 'Star Match', pointsFor(n), n <= 16 ? ['match'] : [])
    } else timer.current = setTimeout(() => setUp([]), 1100)
  }
  const won = tiles.length > 0 && found.length === PAIRS

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-5 flex items-baseline justify-between">
        <h1 className="text-3xl">Star Match</h1>
        {tiles.length > 0 && <p className="font-bold text-gold">{moves} {moves === 1 ? 'move' : 'moves'}, {found.length} of {PAIRS} pairs</p>}
      </div>
      {tiles.length === 0 && (
        <div className="panel p-8 text-center">
          <p className="mb-6 text-lg">Find the 8 pairs. Each constellation shape goes with its name.</p>
          <button type="button" onClick={start} className="btn-gold text-lg">Deal the cards</button>
        </div>
      )}
      {won && <GameEnd title="All matched!" text={`You did it in ${moves} moves, for ${pointsFor(moves)} points.`} onAgain={start} />}
      {tiles.length > 0 && !won && (
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {tiles.map((t, i) => {
            const done = found.includes(t.con)
            const open = done || up.includes(i)
            const name = getItem(t.con).name
            return (
              <button key={i} type="button" onClick={() => flip(i)}
                aria-label={open ? (t.face === 'name' ? name : done ? `Shape of ${name}` : 'A constellation shape') : `Card ${i + 1}, face down`}
                className={`flex aspect-[3/4] items-center justify-center rounded-2xl border-2 p-1 transition ${done ? 'border-green-400 bg-green-900/50' : open ? 'border-gold bg-navy-950' : 'border-white/15 bg-navy-700 hover:border-white/50'}`}>
                {!open ? <svg viewBox="0 0 24 24" className="w-8 text-white/30" aria-hidden><path fill="currentColor" d="M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z" /></svg>
                  : t.face === 'shape' ? <Figure id={t.con} label="" field={false} className="w-full" />
                  : <span className="font-display text-[clamp(.7rem,2.9vw,1.15rem)] leading-tight">{name}</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
