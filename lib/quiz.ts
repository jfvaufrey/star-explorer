import { constellations, hasProperStarName, meaningInSentence } from '@/data/constellations'
import { brightStars } from '@/data/stars'
import { COLOUR_NAMES, getItem, type Item } from './sky'

export interface Option { value: string; label: string; figure?: string }
export interface Question {
  prompt: string
  /** Big text under the prompt */
  title?: string
  figure?: { id: string; star?: string }
  options: Option[]
  answer: string
  /** Shown after answering */
  explain: string
}

export type Rng = () => number
export function shuffle<T>(arr: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
/** Same seed, same sequence: everyone gets the same daily challenge. */
export function seeded(seed: string): Rng {
  let h = 2166136261
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type QuestionType = 'name-it' | 'find-it' | 'brightest' | 'meaning' | 'true-false' | 'home' | 'colour'

/** Three wrong answers, from the same lesson pool when it is big enough. */
function others(item: Item, pool: Item[], rng: Rng, n = 3): Item[] {
  const near = pool.filter(p => p.kind === item.kind && p.id !== item.id)
  if (near.length >= n) return shuffle(near, rng).slice(0, n)
  const all: Item[] = item.kind === 'star' ? brightStars.map(s => getItem('*' + s.name)) : constellations.map(c => getItem(c.id))
  const rest = shuffle(all.filter(p => p.id !== item.id && !near.some(x => x.id === p.id)), rng)
  return [...near, ...rest].slice(0, n)
}

export function makeQuestion(item: Item, pool: Item[], type: QuestionType, rng: Rng = Math.random): Question {
  const { con } = item
  if (item.kind === 'star') {
    const explain = `${item.name} is in ${con.name}, ${meaningInSentence(con)}.`
    if (type === 'home' || type === 'brightest') {
      const wrong = shuffle(constellations.filter(c => c.id !== con.id && brightStars.some(s => s.con === c.id)), rng).slice(0, 3)
      return { prompt: 'Which constellation is this star in?', title: item.name, answer: con.id, explain,
        options: shuffle([con, ...wrong], rng).map(c => ({ value: c.id, label: c.name })) }
    }
    if (type === 'true-false' || type === 'colour') {
      // Only clearly different colours, so nobody has to argue about "white" versus "blue-white".
      const cool = item.info.colour >= 4
      if (cool || item.info.colour <= 1) {
        const saysCool = rng() < 0.5
        return { prompt: 'True or false?', title: `${item.name} looks ${saysCool ? 'orange or red' : 'white or blue-white'}.`,
          options: TF, answer: String(saysCool === cool), explain: `${item.name} looks ${COLOUR_NAMES[item.info.colour].toLowerCase()}.` }
      }
    }
    return { prompt: 'What is the name of the circled star?', figure: { id: con.id, star: item.name }, answer: item.id, explain,
      options: shuffle([item, ...others(item, pool, rng)], rng).map(o => ({ value: o.id, label: o.name })) }
  }

  const explain = `${con.name} is ${meaningInSentence(con)}. Its brightest star is ${con.star}.`
  if (type === 'find-it') {
    return { prompt: 'Which one is', title: `${con.name}, ${meaningInSentence(con)}?`, answer: con.id, explain,
      options: shuffle([item, ...others(item, pool, rng)], rng).map(o => ({ value: o.id, label: o.name, figure: o.id })) }
  }
  if (type === 'brightest' && hasProperStarName(con)) {
    const wrong = shuffle(constellations.filter(c => c.id !== con.id && hasProperStarName(c)), rng).slice(0, 3)
    return { prompt: 'What is the brightest star in', title: `${con.name}?`, figure: { id: con.id }, answer: con.star, explain,
      options: shuffle([con, ...wrong], rng).map(c => ({ value: c.star, label: c.star })) }
  }
  if (type === 'meaning' || type === 'true-false') {
    const [other] = others(item, pool, rng, 1)
    // Two constellations can share a meaning (Hercules and Perseus are both "The Hero").
    const truth = rng() < 0.5 || other.con.meaning === con.meaning
    return { prompt: 'True or false?', title: `${con.name} is ${meaningInSentence(truth ? con : other.con)}.`, figure: { id: con.id },
      options: TF, answer: String(truth), explain }
  }
  return { prompt: 'Which constellation is this?', figure: { id: con.id }, answer: con.id, explain,
    options: shuffle([item, ...others(item, pool, rng)], rng).map(o => ({ value: o.id, label: o.name })) }
}
const TF: Option[] = [{ value: 'true', label: 'True' }, { value: 'false', label: 'False' }]

export function makeQuiz(pool: Item[], count: number, rng: Rng = Math.random): Question[] {
  const conTypes: QuestionType[] = ['name-it', 'find-it', 'brightest', 'true-false']
  const starTypes: QuestionType[] = ['name-it', 'home', 'name-it', 'colour']
  return shuffle(pool, rng).slice(0, count).map((item, i) =>
    makeQuestion(item, pool, (item.kind === 'star' ? starTypes : conTypes)[i % 4], rng))
}

export const starsFor = (right: number, total: number) => (right / total >= 0.9 ? 3 : right / total >= 0.6 ? 2 : 1)
