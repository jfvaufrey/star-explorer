'use client'
import { useSyncExternalStore } from 'react'
import { collections, lessonsOf } from '@/data/collections'

export interface LessonResult { known: number; total: number }
export interface Profile {
  learned: string[]
  lessons: Record<string, LessonResult>
  badges: string[]
  streak: { count: number; last: string }
  daily: { date: string; score: number } | null
  best: Record<string, number>
}
export interface Score { name: string; score: number; mode: string; date: string }
interface Root {
  player: string
  /** The welcome window has been answered or skipped on this device */
  welcomed?: boolean
  /** Player names whose scores may go on the worldwide board */
  sharing?: string[]
  profiles: Record<string, Profile>
  scores: Score[]
}

const KEY = 'star_explorer_v1'
const EMPTY_PROFILE: Profile = { learned: [], lessons: {}, badges: [], streak: { count: 0, last: '' }, daily: null, best: {} }
const EMPTY: Root = { player: '', profiles: {}, scores: [] }

let cachedRaw: string | null = null
let cached: Root = EMPTY
const listeners = new Set<() => void>()

function read(): Root {
  let raw: string | null = cachedRaw
  try { raw = localStorage.getItem(KEY) } catch { return cached } // storage blocked: keep going in memory
  if (raw !== cachedRaw) {
    cachedRaw = raw
    try { cached = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY } catch { cached = EMPTY }
  }
  return cached
}
function write(next: Root) {
  const raw = JSON.stringify(next)
  try { localStorage.setItem(KEY, raw); cachedRaw = raw } catch { /* private mode: progress lasts until the page closes */ }
  cached = next
  listeners.forEach(l => l())
}
function subscribe(l: () => void) {
  listeners.add(l)
  window.addEventListener('storage', l)
  return () => { listeners.delete(l); window.removeEventListener('storage', l) }
}

const slot = (name: string) => `p:${name.trim().toLowerCase()}`
const profileOf = (r: Root): Profile => ({ ...EMPTY_PROFILE, ...r.profiles[slot(r.player)] })

const isSharing = (r: Root) => !!r.player && !!r.sharing?.includes(slot(r.player))

export function useStore() {
  const root = useSyncExternalStore(subscribe, read, () => EMPTY)
  return { player: root.player, profile: profileOf(root), scores: root.scores, sharing: isSharing(root), welcomed: !!root.welcomed || !!root.player }
}

/** False on the server and during the first paint, true once saved progress is readable. */
export const useReady = () => useSyncExternalStore(() => () => {}, () => true, () => false)

export function localDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const useToday = () => useSyncExternalStore(() => () => {}, () => localDate(), () => '')

/** Streak to show: a streak whose last day is before yesterday is over. */
export function currentStreak(p: Profile, today: string) {
  const y = new Date(); y.setDate(y.getDate() - 1)
  return p.streak.last === today || p.streak.last === localDate(y) ? p.streak.count : 0
}

export const BADGES: { id: string; icon: string; name: string; desc: string }[] = [
  { id: 'first', icon: '🔭', name: 'First Light', desc: 'Finish your first lesson' },
  { id: 'ten', icon: '🌌', name: 'Stargazer', desc: 'Finish 10 lessons' },
  { id: 'perfect', icon: '💯', name: 'Perfect Night', desc: 'Get every quiz question right' },
  { id: 'famous', icon: '⭐', name: 'Good Start', desc: 'Finish all Start Here lessons' },
  { id: 'bright-stars', icon: '💎', name: 'Star Namer', desc: 'Finish all Bright Stars lessons' },
  { id: 'zodiac', icon: '🦁', name: 'Zodiac Keeper', desc: 'Finish all Zodiac lessons' },
  { id: 'north', icon: '🧭', name: 'North Finder', desc: 'Finish Around the North Star' },
  { id: 'seasons', icon: '🍂', name: 'Four Seasons', desc: 'Finish winter, spring, summer and autumn' },
  { id: 'south', icon: '🐧', name: 'Southern Sailor', desc: 'Finish all Far South lessons' },
  { id: 'all', icon: '👑', name: 'All 88', desc: 'Know every constellation' },
  { id: 'speed', icon: '☄️', name: 'Shooting Star', desc: 'Get 15 right in Speed Round' },
  { id: 'match', icon: '🧠', name: 'Sharp Memory', desc: 'Win Star Match in 16 moves or fewer' },
  { id: 'connect', icon: '✏️', name: 'Dot Joiner', desc: 'Draw all 8 shapes in Connect the Stars' },
  { id: 'week', icon: '🔥', name: '7-Day Streak', desc: 'Play 7 days in a row' },
  { id: 'month', icon: '🌙', name: '30-Day Streak', desc: 'Play 30 days in a row' },
]

/** Apply a change to the current player's profile, count today towards the streak, and work out badges. */
function update(change: (p: Profile) => Profile, extraBadges: string[] = [], score?: Omit<Score, 'name' | 'date'>) {
  const root = read()
  const today = localDate()
  let p = change(profileOf(root))
  if (p.streak.last !== today) p = { ...p, streak: { count: currentStreak(p, today) + 1, last: today } }

  const done = (id: string) => {
    const c = collections.find(x => x.id === id)!
    return lessonsOf(c).every((_, i) => p.lessons[`${id}:${i}`])
  }
  const badges = new Set([...p.badges, ...extraBadges])
  const n = Object.keys(p.lessons).length
  if (n >= 1) badges.add('first')
  if (n >= 10) badges.add('ten')
  for (const id of ['famous', 'bright-stars', 'zodiac', 'north', 'south']) if (done(id)) badges.add(id)
  if (['winter', 'spring', 'summer', 'autumn'].every(done)) badges.add('seasons')
  if (p.learned.filter(id => !id.startsWith('*')).length >= 88) badges.add('all')
  if (p.streak.count >= 7) badges.add('week')
  if (p.streak.count >= 30) badges.add('month')
  p = { ...p, badges: [...badges] }

  const scores = score && score.score > 0
    ? [...root.scores, { ...score, name: root.player || 'Guest', date: today }].sort((a, b) => b.score - a.score).slice(0, 200)
    : root.scores
  write({ ...root, profiles: { ...root.profiles, [slot(root.player)]: p }, scores })
  if (score && score.score > 0 && isSharing(root)) {
    // Fire and forget: the score is already safe on this device.
    fetch('/api/leaderboard', {
      method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: root.player, score: score.score, mode: score.mode }),
    }).catch(() => {})
  }
}

export function markWelcomed() {
  const root = read()
  if (!root.welcomed) write({ ...root, welcomed: true })
}

/** Has this name, on this device, chosen to be on the worldwide board? */
export const sharesScores = (name: string) => !!name.trim() && !!read().sharing?.includes(slot(name))

export function setPlayer(name: string, share: boolean) {
  const root = read()
  const player = name.trim().slice(0, 20)
  const profiles = { ...root.profiles }
  let scores = root.scores
  // A guest who picks a new name keeps what they have learned so far.
  if (!root.player && player && !profiles[slot(player)] && profiles[slot('')]) {
    profiles[slot(player)] = profiles[slot('')]
    delete profiles[slot('')]
    scores = scores.map(s => (s.name === 'Guest' ? { ...s, name: player } : s))
  }
  const others = (root.sharing ?? []).filter(s => s !== slot(player))
  write({ ...root, player, profiles, scores, sharing: share && player ? [...others, slot(player)] : others })
}

export function finishLesson(key: string, known: string[], learning: string[], total: number) {
  update(p => ({
    ...p,
    learned: [...new Set([...p.learned.filter(id => !learning.includes(id)), ...known])],
    lessons: { ...p.lessons, [key]: { known: Math.max(known.length, p.lessons[key]?.known ?? 0), total } },
  }))
}
export function finishQuiz(mode: string, correct: number, total: number, points: number) {
  update(p => p, correct === total ? ['perfect'] : [], { score: points, mode })
}
export function finishGame(game: string, mode: string, points: number, badges: string[] = []) {
  update(p => ({ ...p, best: { ...p.best, [game]: Math.max(points, p.best[game] ?? 0) } }), badges, { score: points, mode })
}
export function finishDaily(score: number) {
  const date = localDate()
  update(p => ({ ...p, daily: { date, score } }), [], { score: score * 100, mode: 'Daily Challenge' })
}
