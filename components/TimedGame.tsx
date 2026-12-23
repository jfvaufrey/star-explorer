'use client'
import { useEffect, useRef, useState } from 'react'
import { constellations } from '@/data/constellations'
import { collectionById } from '@/data/collections'
import { brightStars } from '@/data/stars'
import { makeQuestion, shuffle, type Question } from '@/lib/quiz'
import { getItem, type Item } from '@/lib/sky'
import { finishGame } from '@/lib/store'
import { GameEnd } from './GameEnd'
import { QuestionView } from './QuestionView'

const SECONDS = 60
const GAMES = {
  speed: { name: 'Speed Round', how: 'Name as many constellations as you can. The famous ones come first, then it gets harder!' },
  'star-dash': { name: 'Star Dash', how: 'Match each bright star to its constellation. Three right in a row earns double points!' },
}

/** An endless supply of questions, without repeats until everything has been asked. */
function deck(game: keyof typeof GAMES): Item[] {
  if (game === 'star-dash') return shuffle(brightStars).map(s => getItem('*' + s.name))
  const famous = collectionById.get('famous')!.items
  return [...shuffle(famous), ...shuffle(constellations.map(c => c.id).filter(id => !famous.includes(id)))].map(getItem)
}

export function TimedGame({ game }: { game: keyof typeof GAMES }) {
  const [phase, setPhase] = useState<'intro' | 'play' | 'end'>('intro')
  const [left, setLeft] = useState(SECONDS)
  const [q, setQ] = useState<Question | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState({ right: 0, points: 0, run: 0 })
  const run = useRef({ ends: 0, cards: [] as Item[], score })

  const draw = () => {
    if (!run.current.cards.length) run.current.cards = deck(game)
    const item = run.current.cards.shift()!
    const all = game === 'speed' ? constellations.map(c => getItem(c.id)) : brightStars.map(s => getItem('*' + s.name))
    setQ(makeQuestion(item, all, game === 'speed' ? 'name-it' : 'home'))
    setPicked(null)
  }
  const start = () => {
    const zero = { right: 0, points: 0, run: 0 }
    run.current = { ends: Date.now() + SECONDS * 1000, cards: deck(game), score: zero }
    setScore(zero); setLeft(SECONDS); setPhase('play'); draw()
  }

  useEffect(() => {
    if (phase !== 'play') return
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((run.current.ends - Date.now()) / 1000))
      setLeft(s)
      if (s === 0) {
        clearInterval(t)
        const { right, points } = run.current.score
        finishGame(game, GAMES[game].name, points, game === 'speed' && right >= 15 ? ['speed'] : [])
        setPhase('end')
      }
    }, 200)
    return () => clearInterval(t)
  }, [phase, game])

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const pick = (v: string) => {
    setPicked(v)
    const good = v === q!.answer
    const s = run.current.score
    const streak = good ? s.run + 1 : 0
    const next = { right: s.right + (good ? 1 : 0), run: streak, points: s.points + (good ? (game === 'star-dash' && streak >= 3 ? 200 : 100) : 0) }
    run.current.score = next
    setScore(next)
    timer.current = setTimeout(draw, good ? 450 : 1300)
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-5 text-3xl">{GAMES[game].name}</h1>
      {phase === 'intro' && (
        <div className="panel p-8 text-center">
          <p className="mb-6 text-lg">{GAMES[game].how}</p>
          <button type="button" onClick={start} className="btn-gold text-lg">Start the clock</button>
        </div>
      )}
      {phase === 'play' && q && (
        <>
          <div className="mb-4 flex items-center justify-between font-display text-2xl">
            <span role="timer" className={left <= 10 ? 'text-red-300' : ''}>{left}s</span>
            <span className="text-gold">{score.points} points{score.run >= 3 && <span className="ml-2 text-base text-white/80">{score.run} in a row!</span>}</span>
          </div>
          <QuestionView q={q} picked={picked} onPick={pick} compact />
        </>
      )}
      {phase === 'end' && <GameEnd title="Time’s up!" text={`You got ${score.right} right, for ${score.points} points.`} onAgain={start} celebrate={score.right >= 5} />}
    </div>
  )
}
