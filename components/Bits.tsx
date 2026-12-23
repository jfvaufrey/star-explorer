'use client'
import { useEffect } from 'react'
import confetti from 'canvas-confetti'

export function Progress({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="h-3 overflow-hidden rounded-full bg-white/10">
      <div className="h-full rounded-full bg-gold transition-[width] duration-500" style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
    </div>
  )
}

export function StarRating({ n, small }: { n: number; small?: boolean }) {
  return (
    <span role="img" aria-label={`${n} out of 3 stars`} className={small ? 'text-lg' : 'text-5xl'}>
      {[1, 2, 3].map(i => <span key={i} aria-hidden className={i <= n ? 'text-gold' : 'text-white/20'}>★</span>)}
    </span>
  )
}

/** Fires once when it appears. */
export function Celebrate() {
  useEffect(() => {
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, shapes: ['star', 'circle'], colors: ['#ffd84a', '#8ecbff', '#ffffff', '#e2a4ff'], disableForReducedMotion: true })
  }, [])
  return null
}
