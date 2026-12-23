'use client'
import Link from 'next/link'
import { useState } from 'react'
import { collectionById, lessonsOf } from '@/data/collections'
import { makeQuestion, starsFor, shuffle, type Question } from '@/lib/quiz'
import { COLOUR_NAMES, getItem, type Item } from '@/lib/sky'
import { finishLesson, useStore } from '@/lib/store'
import { Celebrate, Progress, StarRating } from './Bits'
import { CollectionGrid } from './CollectionGrid'
import { Figure } from './Figure'
import { QuizRun } from './QuizRun'

type View = { at: 'list' } | { at: 'card' | 'done'; lesson: number } | { at: 'check'; lesson: number; questions: Question[] }

export function Learn({ id }: { id: string }) {
  const c = collectionById.get(id)!
  const lessons = lessonsOf(c)
  const { profile } = useStore()
  const [view, setView] = useState<View>({ at: 'list' })
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState<string[]>([])
  const [learning, setLearning] = useState<string[]>([])

  const start = (lesson: number) => {
    setView({ at: 'card', lesson }); setI(0); setFlipped(false); setKnown([]); setLearning([])
    window.scrollTo(0, 0)
  }

  if (view.at === 'list') {
    const done = lessons.filter((_, n) => profile.lessons[`${id}:${n}`]).length
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-4xl" style={{ color: c.color }}>{c.name}</h1>
          <p className="mt-1 mb-5 text-white/75">{c.when}. {c.items.length} cards in {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'}.</p>
          <Progress value={done} max={lessons.length} label="Lessons finished" />
          <ol className="mt-5 grid gap-3">
            {lessons.map((keys, n) => {
              const r = profile.lessons[`${id}:${n}`]
              const items = keys.map(getItem)
              return (
                <li key={n}>
                  <button type="button" onClick={() => start(n)} className="panel flex w-full items-center gap-4 p-3 text-left transition hover:border-gold">
                    <Figure id={items[0].con.id} label="" field={false} lineColour={c.color} className="size-16 shrink-0 rounded-xl bg-navy-950" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xl">Lesson {n + 1}</span>
                      <span className="block truncate text-sm text-white/70">{items.map(x => x.name).join(', ')}</span>
                    </span>
                    {r && <StarRating small n={starsFor(r.known, r.total)} />}
                  </button>
                </li>
              )
            })}
          </ol>
          <Link href={`/quiz/${id}`} className="btn-quiet mt-5 w-full">Take the {c.name} quiz</Link>
        </div>
        <h2 className="mt-14 mb-4 text-2xl">More to explore</h2>
        <CollectionGrid mode="learn" current={id} />
      </div>
    )
  }

  const items = lessons[view.lesson].map(getItem)

  if (view.at === 'done') {
    const next = view.lesson + 1 < lessons.length ? view.lesson + 1 : null
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <Celebrate />
        <div className="panel p-8">
          <h1 className="mb-3 text-4xl">Lesson {view.lesson + 1} done!</h1>
          <StarRating n={starsFor(known.length, items.length)} />
          <p className="my-5 text-lg text-white/80">You know {known.length} of {items.length}.{learning.length > 0 && ` Still learning: ${learning.map(k => getItem(k).name).join(', ')}.`}</p>
          <div className="grid gap-3">
            {next !== null && <button type="button" onClick={() => start(next)} className="btn-gold">Next lesson</button>}
            <Link href={`/quiz/${id}`} className={next === null ? 'btn-gold' : 'btn-quiet'}>Take the quiz</Link>
            <button type="button" onClick={() => start(view.lesson)} className="btn-quiet">Repeat this lesson</button>
            <button type="button" onClick={() => setView({ at: 'list' })} className="py-2 font-bold text-white/70 hover:text-white">All lessons</button>
          </div>
        </div>
      </div>
    )
  }

  if (view.at === 'check') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-4 text-3xl text-gold">Quick check!</h1>
        <QuizRun compact questions={view.questions} onDone={() => setView({ at: 'card', lesson: view.lesson })} />
      </div>
    )
  }

  const item = items[i]
  const answer = (knows: boolean) => {
    const k = knows ? [...known, item.id] : known
    const l = knows ? learning : [...learning, item.id]
    setKnown(k); setLearning(l); setFlipped(false)
    if (i + 1 === items.length) {
      finishLesson(`${id}:${view.lesson}`, k, l, items.length)
      return setView({ at: 'done', lesson: view.lesson })
    }
    setI(i + 1)
    if ((i + 1) % 4 === 0) {
      const recent = items.slice(i - 3, i + 1)
      setView({ at: 'check', lesson: view.lesson, questions: shuffle(recent).slice(0, 3).map((x, n) => makeQuestion(x, items, n === 1 ? 'find-it' : 'name-it')) })
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <div className="mb-3 flex items-center justify-between font-bold text-white/70">
        <button type="button" onClick={() => setView({ at: 'list' })} className="py-1 hover:text-white">← Lessons</button>
        <span>Card {i + 1} of {items.length}</span>
      </div>
      <Progress value={i + 1} max={items.length} label="Lesson progress" />
      <Card key={item.id} item={item} flipped={flipped} onFlip={() => setFlipped(!flipped)} />
      {flipped ? (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => answer(false)} className="btn-quiet">Still learning</button>
          <button type="button" onClick={() => answer(true)} className="btn-gold">I know it!</button>
        </div>
      ) : (
        <button type="button" onClick={() => setFlipped(true)} className="btn-gold w-full">Show me the answer</button>
      )}
    </div>
  )
}

function Card({ item, flipped, onFlip }: { item: Item; flipped: boolean; onFlip: () => void }) {
  const { con } = item
  const star = item.kind === 'star' ? item.name : undefined
  return (
    <div className="flip my-5" onClick={onFlip}>
      <div className={`flip-inner ${flipped ? 'flipped' : ''}`}>
        <div className="panel flex cursor-pointer flex-col items-center justify-center p-5" inert={flipped}>
          <Figure id={con.id} star={star} draw label={star ? 'A constellation with one star circled' : 'The shape of a constellation'} className="aspect-square w-full max-w-sm" />
          <p className="mt-2 font-display text-xl">{star ? 'Which star is circled?' : 'Which constellation is this?'}</p>
        </div>
        <div className="flip-back panel cursor-pointer p-6" inert={!flipped}>
          <div className="flex items-center gap-4">
            <Figure id={con.id} star={star} label="" field={false} className="size-28 shrink-0 rounded-2xl bg-navy-950" />
            <div>
              <h2 className="text-3xl leading-tight">{item.name}</h2>
              <p className="text-lg text-gold">{item.kind === 'star' ? `in ${con.name}` : con.meaning}</p>
            </div>
          </div>
          <p className="my-5 text-lg leading-relaxed">{item.kind === 'star' ? item.star.fact : con.fact}</p>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {(item.kind === 'star'
              ? [['Color', COLOUR_NAMES[item.info.colour]], ['Distance', `about ${item.star.lightYears.toLocaleString('en-US')} light-years`]]
              : [['Brightest star', con.star], ['Best seen', SEEN[con.region]]]
            ).map(([k, v]) => <div key={k} className="rounded-2xl bg-white/5 p-3"><dt className="text-white/70">{k}</dt><dd className="text-base font-bold">{v}</dd></div>)}
          </dl>
          {item.kind === 'star' && <p className="mt-3 text-sm text-white/70">A light-year is how far light travels in one year: about 9.5 trillion kilometers (6 trillion miles)!</p>}
        </div>
      </div>
    </div>
  )
}
const SEEN = {
  north: 'All year, in the north', winter: 'December to February', spring: 'March to May',
  summer: 'June to August', autumn: 'September to November', south: 'From southern lands',
} as const
