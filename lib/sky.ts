import raw from '@/data/figures.json'
import { constellationById, type Constellation } from '@/data/constellations'
import { starByName, type BrightStar } from '@/data/stars'

/** x, y (0-100), magnitude, colour index */
export type Dot = [number, number, number, number]
export interface Figure { dots: Dot[]; edges: [number, number][]; field: Dot[]; main: [number, number]; mainColour: number }
export interface StarInfo { x: number; y: number; mag: number; colour: number }

const data = raw as unknown as { figures: Record<string, Figure>; stars: Record<string, StarInfo> }
export const figureOf = (id: string) => data.figures[id]
export const starInfo = (name: string) => data.stars[name]

export const STAR_COLOURS = ['#a9c8ff', '#f2f6ff', '#fff6dc', '#ffe08a', '#ffb566', '#ff8a6b']
export const COLOUR_NAMES = ['Blue-white', 'White', 'Yellow-white', 'Yellow', 'Orange', 'Red']

/** A learnable thing: a constellation, or a single bright star. Star ids start with "*". */
export type Item =
  | { kind: 'constellation'; id: string; name: string; con: Constellation }
  | { kind: 'star'; id: string; name: string; con: Constellation; star: BrightStar; info: StarInfo }

export function getItem(key: string): Item {
  const con = constellationById.get(key)
  if (con) return { kind: 'constellation', id: key, name: con.name, con }
  const star = starByName.get(key.replace(/^\*/, ''))
  if (!star) throw new Error(`Unknown sky item: ${key}`)
  return { kind: 'star', id: `*${star.name}`, name: star.name, con: constellationById.get(star.con)!, star, info: starInfo(star.name) }
}
