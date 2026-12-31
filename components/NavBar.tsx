'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { markWelcomed, setPlayer, useReady, useStore } from '@/lib/store'

const links = [
  { href: '/learn/famous', base: '/learn', label: 'Learn' },
  { href: '/quiz/famous', base: '/quiz', label: 'Quiz' },
  { href: '/games', base: '/games', label: 'Games' },
  { href: '/sky', base: '/sky', label: 'Tonight’s Sky' },
  { href: '/challenges', base: '/challenges', label: 'Challenges' },
  { href: '/leaderboard', base: '/leaderboard', label: 'Leaderboard' },
]

export function NavBar() {
  const path = usePathname()
  const { player, sharing, welcomed } = useStore()
  const ready = useReady()
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const firstVisit = ready && !welcomed

  useEffect(() => {
    if (firstVisit && !dialog.current?.open) dialog.current?.showModal()
  }, [firstVisit])

  const items = links.map(l => {
    const on = path.startsWith(l.base)
    return (
      <Link key={l.href} href={l.href} onClick={() => setOpen(false)} aria-current={on ? 'page' : undefined}
        className={`rounded-xl px-3 py-2 font-bold whitespace-nowrap transition ${on ? 'bg-gold text-navy-950' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}>
        {l.label}
      </Link>
    )
  })
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2 font-display text-xl whitespace-nowrap">
          <svg viewBox="0 0 24 24" className="size-7 text-gold" aria-hidden><path fill="currentColor" d="M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z" /></svg>
          Star Explorer
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-0.5 text-sm lg:flex">{items}</nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => dialog.current?.showModal()} className="max-w-36 truncate rounded-xl border border-white/15 px-3 py-2 text-sm font-bold text-gold hover:border-gold">
            {ready && player ? player : 'Set your name'}
          </button>
          <button type="button" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)} className="size-10 rounded-xl text-xl hover:bg-white/10 lg:hidden">{open ? '✕' : '☰'}</button>
        </div>
      </div>
      {open && <nav aria-label="Main" className="grid gap-1 border-t border-white/10 p-3 lg:hidden">{items}</nav>}

      <dialog ref={dialog} id="player-dialog" onClose={markWelcomed} aria-labelledby="who" className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-3xl border border-white/15 bg-navy-800 p-7 text-white backdrop:bg-navy-950/80">
        <form method="dialog" onSubmit={e => {
          const f = new FormData(e.currentTarget)
          setPlayer(String(f.get('name') ?? ''), f.has('share'))
        }}>
          <h2 id="who" className="mb-1 text-2xl">{firstVisit ? 'Welcome, explorer!' : 'Who is exploring?'}</h2>
          <label htmlFor="name" className="mb-4 block text-white/75">{firstVisit ? 'What should we call you? ' : 'Each name keeps its own progress on this device. '}Use a nickname, not your real name.</label>
          <input id="name" name="name" required={firstVisit} key={player} defaultValue={player} maxLength={20} autoComplete="off" className="mb-4 w-full rounded-2xl border border-white/20 bg-navy-950 px-4 py-3 text-lg" />
          <label className="mb-5 flex items-start gap-3">
            <input type="checkbox" name="share" key={player + sharing} defaultChecked={player ? sharing : false} className="mt-1 size-5 shrink-0 accent-gold" />
            <span>Show my nickname and best scores on the worldwide leaderboard. Everyone can see it.</span>
          </label>
          <div className="flex gap-3">
            <button type="submit" className="btn-gold flex-1">{firstVisit ? 'Start exploring' : 'Save'}</button>
            <button type="button" onClick={() => dialog.current?.close()} className="btn-quiet">{firstVisit ? 'Skip for now' : 'Cancel'}</button>
          </div>
        </form>
      </dialog>
    </header>
  )
}
