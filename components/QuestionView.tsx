'use client'
import type { Question } from '@/lib/quiz'
import { Figure } from './Figure'

interface Props { q: Question; picked: string | null; onPick: (value: string) => void; compact?: boolean }

export function QuestionView({ q, picked, onPick, compact }: Props) {
  const pictures = q.options.some(o => o.figure)
  return (
    <div>
      <div className="panel mb-4 p-5 text-center">
        {q.figure && (
          <Figure id={q.figure.id} star={q.figure.star} label={q.figure.star ? 'A constellation with one star circled' : 'The shape of a constellation'}
            className={`mx-auto mb-3 aspect-square rounded-2xl bg-navy-950 ${compact ? 'w-48' : 'w-64 max-w-full'}`} />
        )}
        <h2 className="text-xl sm:text-2xl">
          <span className={q.title ? 'block text-base text-white/70' : ''}>{q.prompt}</span>
          {q.title}
        </h2>
      </div>
      <div className={`grid gap-3 ${pictures || q.options.length === 2 || compact ? 'grid-cols-2' : 'sm:grid-cols-2'}`}>
        {q.options.map((o, i) => {
          const right = picked !== null && o.value === q.answer
          const wrong = picked === o.value && !right
          const tone = right ? 'border-green-400 bg-green-700' : wrong ? 'border-red-400 bg-red-800' : picked ? 'border-white/5 bg-white/5 text-white/60' : 'border-white/15 bg-white/5 hover:border-gold hover:bg-white/10'
          return (
            <button key={o.value} type="button" disabled={picked !== null} onClick={() => onPick(o.value)}
              className={`min-h-14 rounded-2xl border-2 px-4 py-3 text-lg font-bold transition ${tone}`}>
              {o.figure && <Figure id={o.figure} label={`Shape ${i + 1}`} className="mx-auto aspect-square w-full max-w-44 rounded-xl bg-navy-950" />}
              {(!o.figure || picked !== null) && <span className={o.figure ? 'mt-2 block text-base' : ''}>{o.label}</span>}
              {right && <span aria-label=" (correct)"> ✓</span>}
              {wrong && <span aria-label=" (your answer, not correct)"> ✗</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
