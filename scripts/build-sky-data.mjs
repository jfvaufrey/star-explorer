// Turns the d3-celestial star catalogue into the two JSON files the app draws from,
// and checks the hand-written facts in data/*.ts against the catalogue.
// Run with: npm run data
import fs from 'node:fs'
import { constellations } from '../data/constellations.ts'
import { brightStars } from '../data/stars.ts'

const src = f => JSON.parse(fs.readFileSync(new URL(`../node_modules/d3-celestial/data/${f}`, import.meta.url), 'utf8'))
const stars = src('stars.6.json').features
// Betelgeuse varies around the orange/red cut-off, but it is a red supergiant
stars.find(s => s.id === 27989).properties.bv = 1.85
const names = src('starnames.json')
const lines = src('constellations.lines.json').features
const D = Math.PI / 180
const r1 = n => Math.round(n * 10) / 10
const r2 = n => Math.round(n * 100) / 100
const problems = []

// 0 blue-white, 1 white, 2 yellow-white, 3 yellow, 4 orange, 5 red (from the B-V colour index)
const colour = bv => { const b = Number(bv) || 0; return b < 0 ? 0 : b < 0.3 ? 1 : b < 0.6 ? 2 : b < 0.95 ? 3 : b < 1.58 ? 4 : 5 }
const greek = { Alpha: 'α', Beta: 'β', Gamma: 'γ', Delta: 'δ', Nu: 'ν' }
const vec = ([ra, dec]) => [Math.cos(dec * D) * Math.cos(ra * D), Math.cos(dec * D) * Math.sin(ra * D), Math.sin(dec * D)]

const figures = {}, mapLines = {}, starInfo = {}
if (constellations.length !== 88 || new Set(constellations.map(c => c.id)).size !== 88) problems.push('expected 88 unique constellations')

for (const con of constellations) {
  const paths = lines.filter(f => f.id === con.id).flatMap(f => f.geometry.coordinates)
  if (!paths.length) { problems.push(`${con.id}: no figure`); continue }
  const keys = [...new Set(paths.flat().map(String))]
  const pts = keys.map(k => k.split(',').map(Number))
  const m = pts.map(vec).reduce((a, b) => a.map((x, i) => x + b[i]))
  const len = Math.hypot(...m)
  const ra0 = Math.atan2(m[1], m[0]), de0 = Math.asin(m[2] / len)
  // Stereographic, north up, east to the left: the way you see it looking up.
  const proj = ([ra, dec]) => {
    const a = ra * D - ra0, d = dec * D
    const cosc = Math.sin(de0) * Math.sin(d) + Math.cos(de0) * Math.cos(d) * Math.cos(a)
    const k = 2 / (1 + cosc)
    return [-k * Math.cos(d) * Math.sin(a), -k * (Math.cos(de0) * Math.sin(d) - Math.sin(de0) * Math.cos(d) * Math.cos(a)), cosc]
  }
  const p = pts.map(proj)
  const lo = i => Math.min(...p.map(q => q[i])), hi = i => Math.max(...p.map(q => q[i]))
  const cx = (lo(0) + hi(0)) / 2, cy = (lo(1) + hi(1)) / 2
  const half = Math.max(hi(0) - lo(0), hi(1) - lo(1), 6 * D) / 2
  const place = c => { const q = proj(c); return [r1(50 + ((q[0] - cx) / half) * 38), r1(50 + ((q[1] - cy) / half) * 38), q[2]] }

  const catalogue = c => stars.find(s => Math.hypot((s.geometry.coordinates[0] - c[0]) * Math.cos(c[1] * D), s.geometry.coordinates[1] - c[1]) < 0.02)
  const used = new Set()
  const dots = pts.map(c => {
    const s = catalogue(c)
    if (s) used.add(s.id)
    else console.log(`note: ${con.id} has a figure point with no star brighter than magnitude 6 (variable star)`)
    const [x, y] = place(c)
    return [x, y, s ? r1(s.properties.mag) : 5, s ? colour(s.properties.bv) : 5]
  })
  const edges = []
  for (const path of paths) for (let i = 1; i < path.length; i++) {
    const e = [keys.indexOf(String(path[i - 1])), keys.indexOf(String(path[i]))].sort((a, b) => a - b)
    if (e[0] !== e[1] && !edges.some(o => o[0] === e[0] && o[1] === e[1])) edges.push(e)
  }
  const field = stars.filter(s => s.properties.mag < 5.3 && !used.has(s.id))
    .map(s => [...place(s.geometry.coordinates), s]).filter(q => q[2] > 0 && q[0] > 1 && q[0] < 99 && q[1] > 1 && q[1] < 99)
    .sort((a, b) => a[3].properties.mag - b[3].properties.mag).slice(0, 45)
    .map(q => [q[0], q[1], r1(q[3].properties.mag), colour(q[3].properties.bv)])

  // Check the brightest star
  const own = stars.filter(s => names[s.id]?.c === con.id).sort((a, b) => a.properties.mag - b.properties.mag)
  const [first] = own
  const letter = greek[con.star.split(' ')[0]]
  const ok = s => names[s.id].name === con.star || (letter && names[s.id].bayer.startsWith(letter))
  const main = own.find(ok)
  if (!main || main.properties.mag > first.properties.mag + 0.001) problems.push(`${con.id}: says ${con.star}, catalogue says ${names[first.id].name || names[first.id].bayer}`)
  const at = main && place(main.geometry.coordinates)
  figures[con.id] = { dots, edges, field, main: at ? [at[0], at[1]] : null, mainColour: main ? colour(main.properties.bv) : 1 }
  mapLines[con.id] = { c: [r1(ra0 / D), r1(de0 / D)], l: paths.map(path => path.map(q => q.map(r2))) }

  for (const b of brightStars.filter(b => b.con === con.id)) {
    const s = own.find(s => names[s.id].name === b.name)
    if (!s) { problems.push(`star ${b.name} not found in ${con.id}`); continue }
    const [x, y] = place(s.geometry.coordinates)
    starInfo[b.name] = { x, y, mag: s.properties.mag, colour: colour(s.properties.bv) }
    if (x < 3 || x > 97 || y < 3 || y > 97) problems.push(`star ${b.name} falls outside its figure`)
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
const out = (f, d) => { const t = JSON.stringify(d); fs.writeFileSync(new URL(`../data/${f}`, import.meta.url), t); console.log(f, (t.length / 1024).toFixed(0) + ' KB') }
out('figures.json', { figures, stars: starInfo })
out('sky-map.json', {
  stars: stars.filter(s => s.properties.mag <= 4.8).sort((a, b) => a.properties.mag - b.properties.mag).map(s => [r2(s.geometry.coordinates[0]), r2(s.geometry.coordinates[1]), r1(s.properties.mag), colour(s.properties.bv)]),
  constellations: mapLines,
})
console.log(Object.entries(starInfo).map(([n, s]) => `${n}:${['blue-white','white','yellow-white','yellow','orange','red'][s.colour]}/${s.mag}`).join(' '))
