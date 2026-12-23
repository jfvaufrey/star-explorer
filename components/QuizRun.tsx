'use client'
import { useState } from 'react'
import type { Question } from '@/lib/quiz'
import { Progress } from './Bits'
import { QuestionView } from './QuestionView'

/** Runs through a list of questions one by one, showing the answer after each. */
export function QuizRun({ questions, onDone, compact }: { questions: Question[]; onDone: (right: number) => void; compact?: boolean }) {
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [right, setRight] = useState(0)
  const q = questions[i]
  const last = i + 1 === questions.length

  const pick = (v: string) => {
    setPicked(v)
    if (v === q.answer) setRight(r => r + 1)
  }
  const next = () => {
    window.scrollTo(0, 0)
    if (last) return onDone(right)
    setI(i + 1)
    setPicked(null)
  }
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm font-bold text-white/70">
        <span>Question {i + 1} of {questions.length}</span>
        <span>{right} right</span>
      </div>
      <div className="mb-5"><Progress value={i + (picked ? 1 : 0)} max={questions.length} label="Quiz progress" /></div>
      <QuestionView key={i} q={q} picked={picked} onPick={pick} compact={compact} />
      <div aria-live="polite" className="mt-4 min-h-32">
        {picked && (
          <div className="panel flex flex-col items-center gap-4 p-4 text-center sm:flex-row sm:text-left">
            <p className="flex-1"><strong className="text-gold">{picked === q.answer ? 'Yes!' : 'Not quite.'}</strong> {q.explain}</p>
            <button type="button" autoFocus onClick={next} className="btn-gold">{last ? 'Finish' : 'Next'}</button>
          </div>
        )}
      </div>
    </div>
  )
}
