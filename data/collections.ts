import { constellations } from './constellations'
import { brightStars } from './stars'

export interface Collection {
  id: string
  name: string
  /** One line for the card */
  blurb: string
  /** When and where to look */
  when: string
  color: string
  /** Constellation whose figure is drawn on the card */
  cover: string
  kind: 'constellation' | 'star'
  /** Constellation codes, or star names when kind is "star" */
  items: string[]
}

const inRegion = (r: string) => constellations.filter(c => c.region === r).map(c => c.id)

export const collections: Collection[] = [
  { id: 'famous', name: 'Start Here', blurb: 'The 12 most famous', when: 'A mix from all over the sky', color: '#ffd84a', cover: 'Ori', kind: 'constellation',
    items: ['Ori', 'UMa', 'Cas', 'Leo', 'Cyg', 'Sco', 'UMi', 'Tau', 'Gem', 'CMa', 'Lyr', 'Cru'] },
  { id: 'bright-stars', name: 'Bright Stars', blurb: 'Sirius, Vega and friends', when: 'Learn stars by name', color: '#8ecbff', cover: 'CMa', kind: 'star', items: brightStars.map(s => s.name) },
  { id: 'zodiac', name: 'Zodiac', blurb: 'Along the Sun’s path', when: 'All around the year', color: '#ff9d5c', cover: 'Tau', kind: 'constellation',
    items: ['Ari', 'Tau', 'Gem', 'Cnc', 'Leo', 'Vir', 'Lib', 'Sco', 'Sgr', 'Cap', 'Aqr', 'Psc'] },
  { id: 'north', name: 'Around the North Star', blurb: 'Up all night, all year', when: 'Any night from most northern lands', color: '#7fe0d0', cover: 'UMa', kind: 'constellation', items: inRegion('north') },
  { id: 'winter', name: 'Winter Sky', blurb: 'Orion and his neighbors', when: 'Evenings, December to February', color: '#7fb2ff', cover: 'Gem', kind: 'constellation', items: inRegion('winter') },
  { id: 'spring', name: 'Spring Sky', blurb: 'The Lion and the Kite', when: 'Evenings, March to May', color: '#93e07a', cover: 'Leo', kind: 'constellation', items: inRegion('spring') },
  { id: 'summer', name: 'Summer Sky', blurb: 'The Swan and the Scorpion', when: 'Evenings, June to August', color: '#ff8f8f', cover: 'Sco', kind: 'constellation', items: inRegion('summer') },
  { id: 'autumn', name: 'Autumn Sky', blurb: 'The Winged Horse', when: 'Evenings, September to November', color: '#e2a4ff', cover: 'Peg', kind: 'constellation', items: inRegion('autumn') },
  { id: 'south', name: 'Far South', blurb: 'The Southern Cross', when: 'Best seen from southern lands', color: '#ffc27a', cover: 'Cen', kind: 'constellation', items: inRegion('south') },
  { id: 'all', name: 'The Whole Sky', blurb: 'All 88 constellations', when: 'For true star explorers', color: '#ffffff', cover: 'Dra', kind: 'constellation', items: constellations.map(c => c.id) },
]
export const collectionById = new Map(collections.map(c => [c.id, c]))

/** Split a collection into evenly sized lessons of at most 8 cards. */
export function lessonsOf(c: Collection): string[][] {
  const n = Math.ceil(c.items.length / 8)
  return Array.from({ length: n }, (_, i) =>
    c.items.slice(Math.round((i * c.items.length) / n), Math.round(((i + 1) * c.items.length) / n)))
}
