'use client'
import { useState } from 'react'
import { constellations } from '@/data/constellations'
import { brightStars } from '@/data/stars'
import { makeQuiz, seeded, type Question } from '@/lib/quiz'
import { getItem } from '@/lib/sky'
import { BADGES, currentStreak, finishDaily, localDate, useStore, useToday } from '@/lib/store'
import { Celebrate } from './Bits'
import { QuizRun } from './QuizRun'

const COUNT = 5
export function Challenges() {
  const { profile } = useStore()
  const today = useToday()
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [justDone, setJustDone] = useState(false)
  const done = profile.daily && profile.daily.date === today ? profile.daily : null
  const streak = today ? currentStreak(profile, today) : 0

  const start = () => {
    const pool = [...constellations.map(c => c.id), ...brightStars.map(s => '*' + s.name)].map(getItem)
    setQuestions(makeQuiz(pool, COUNT, seeded(localDate())))
  }
  if (questions) return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-4 text-3xl">Daily Challenge</h1>
      <QuizRun questions={questions} onDone={n => { finishDaily(n); setQuestions(null); setJustDone(true) }} />
    </div>
  )
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {justDone && <Celebrate />}
      <h1 className="mb-6 text-4xl">Challenges</h1>
      <section className="panel flex flex-col items-center gap-6 p-7 text-center sm:flex-row sm:text-left">
        <div className="flex-1">
          <h2 className="text-2xl">Daily Challenge</h2>
          <p className="mt-1 text-white/80">{done ? `You got ${done.score} of ${COUNT} today. Come back tomorrow for five new ones!` : 'Five questions from all over the sky. Everyone gets the same ones each day.'}</p>
          <p className="mt-2 font-bold text-gold">{streak > 0 ? `${streak}-day streak` : 'Play today to start a streak'}</p>
        </div>
        {!done && <button type="button" onClick={start} className="btn-gold text-lg">Start today’s challenge</button>}
      </section>
      <h2 className="mt-10 mb-4 text-2xl">Badges: {profile.badges.length} of {BADGES.length}</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {BADGES.map(b => {
          const has = profile.badges.includes(b.id)
          return (
            <li key={b.id} className={`rounded-2xl border p-4 text-center ${has ? 'border-gold/60 bg-gold/10' : 'border-white/10 bg-white/5'}`}>
              <div aria-hidden className={`text-4xl ${has ? '' : 'opacity-30 grayscale'}`}>{b.icon}</div>
              <p className="mt-2 font-display">{b.name}{has && <span className="text-gold"> ✓</span>}</p>
              <p className="text-sm text-white/70">{b.desc}</p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
