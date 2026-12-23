'use client'
import Link from 'next/link'
import { useState } from 'react'
import { collectionById } from '@/data/collections'
import { makeQuiz, starsFor, type Question } from '@/lib/quiz'
import { getItem } from '@/lib/sky'
import { finishQuiz } from '@/lib/store'
import { Celebrate, StarRating } from './Bits'
import { CollectionGrid } from './CollectionGrid'
import { Figure } from './Figure'
import { QuizRun } from './QuizRun'

export function Quiz({ id }: { id: string }) {
  const c = collectionById.get(id)!
  const count = Math.min(12, c.items.length)
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [right, setRight] = useState<number | null>(null)
  const points = (n: number) => Math.round(n * 100 * (n / count >= 0.9 ? 1.5 : n / count >= 0.6 ? 1.2 : 1))

  const start = () => { setRight(null); setQuestions(makeQuiz(c.items.map(getItem), count)); window.scrollTo(0, 0) }

  if (right !== null) return (
    <div className="mx-auto max-w-md px-4 py-12 text-center">
      {right / count >= 0.6 && <Celebrate />}
      <div className="panel p-8">
        <h1 className="mb-3 text-4xl">{right === count ? 'Perfect!' : right / count >= 0.6 ? 'Great job!' : 'Good try!'}</h1>
        <StarRating n={starsFor(right, count)} />
        <p className="my-5 text-lg text-white/80">{right} of {count} right, for {points(right)} points.</p>
        <div className="grid gap-3">
          <button type="button" onClick={start} className="btn-gold">Play again</button>
          <Link href={`/learn/${id}`} className="btn-quiet">Practice with the cards</Link>
          <Link href="/leaderboard" className="btn-quiet">Leaderboard</Link>
        </div>
      </div>
    </div>
  )
  if (questions) return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-4 text-2xl" style={{ color: c.color }}>{c.name} quiz</h1>
      <QuizRun questions={questions} onDone={n => { finishQuiz(`Quiz: ${c.name}`, n, count, points(n)); setRight(n) }} />
    </div>
  )
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="panel mx-auto max-w-xl p-8 text-center">
        <Figure id={c.cover} label="" lineColour={c.color} className="mx-auto mb-4 size-44" />
        <h1 className="text-4xl" style={{ color: c.color }}>{c.name} quiz</h1>
        <p className="mt-2 mb-6 text-white/80">{count} questions. Take your time, there is no clock!</p>
        <button type="button" onClick={start} className="btn-gold w-full text-lg">Start the quiz</button>
      </div>
      <h2 className="mt-14 mb-4 text-2xl">Pick another quiz</h2>
      <CollectionGrid mode="quiz" current={id} />
    </div>
  )
}
