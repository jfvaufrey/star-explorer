import Link from 'next/link'
import { Celebrate } from './Bits'

export function GameEnd({ title, text, onAgain, celebrate = true }: { title: string; text: string; onAgain: () => void; celebrate?: boolean }) {
  return (
    <div className="panel mx-auto max-w-md p-8 text-center">
      {celebrate && <Celebrate />}
      <h2 className="text-4xl">{title}</h2>
      <p className="my-5 text-lg text-white/80">{text}</p>
      <div className="grid gap-3">
        <button type="button" onClick={onAgain} className="btn-gold">Play again</button>
        <Link href="/games" className="btn-quiet">More games</Link>
      </div>
    </div>
  )
}
