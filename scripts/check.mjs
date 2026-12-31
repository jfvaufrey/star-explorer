// Quick checks on the sky maths and the quiz logic. Run with: npm test
import assert from 'node:assert/strict'
import { register } from 'node:module'
register('data:text/javascript,' + encodeURIComponent(`
import { pathToFileURL } from 'node:url'
const root = ${JSON.stringify(new URL('..', import.meta.url).href)}
export async function resolve(s, c, n) {
  if (s.startsWith('@/')) s = root + s.slice(2)
  try { return await n(s, c.parentURL ? c : c) } catch (e) { if (/^(\\.|file:)/.test(s)) return n(s + '.ts', c); throw e }
}
export async function load(u, c, n) {
  if (u.endsWith('.json')) return n(u, { ...c, importAttributes: { type: 'json' } })
  return n(u, c)
}`))
const { altAz, siderealTime, zonedTime, dome, whereToLook } = await import('../lib/astro.ts')
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) < t, `${m}: ${a} vs ${b}`)

// Polaris sits at the height of your latitude, due north, at any time
for (const h of [0, 7, 13]) { const p = altAz(37.95, 89.26, siderealTime(new Date(Date.UTC(2026, 11, 23, h)), 2.35), 48.85); near(p.alt, 48.85, 1, 'Polaris altitude'); assert.ok(p.az < 2 || p.az > 358) }
// Meeus, Astronomical Algorithms, example 12.b: mean sidereal time 1987-04-10 19:21 UT = 128.73787 deg
near(siderealTime(new Date(Date.UTC(1987, 3, 10, 19, 21)), 0), 128.73787, 0.001, 'sidereal time')
// Meeus example 13.b: Venus from Washington: altitude 15.12, azimuth 68.03 from south = 248.03 from north
const v = altAz(347.3193375, -6.71989, siderealTime(new Date(Date.UTC(1987, 3, 10, 19, 21)), -77.0656), 38.9214)
near(v.alt, 15.12, 0.05, 'altitude'); near(v.az, 248.03, 0.05, 'azimuth')
// Time zones: winter, summer, half-hour offset, and past midnight
assert.equal(zonedTime('2026-12-23', 21, 'Europe/Paris').toISOString(), '2026-12-23T20:00:00.000Z')
assert.equal(zonedTime('2026-07-01', 21, 'America/New_York').toISOString(), '2026-07-02T01:00:00.000Z')
assert.equal(zonedTime('2026-12-23', 26.5, 'Asia/Kolkata').toISOString(), '2026-12-23T21:00:00.000Z')
// East is on the left of the dome
assert.ok(dome(10, 90)[0] < 0); assert.ok(dome(10, 180)[1] > 0)
assert.equal(whereToLook(30, 135), 'Face south-east and look about halfway up.')

const { makeQuiz, makeQuestion, seeded } = await import('../lib/quiz.ts')
const { getItem } = await import('../lib/sky.ts')
const { collections, lessonsOf } = await import('../data/collections.ts')
let n = 0
for (const c of collections) {
  assert.deepEqual(lessonsOf(c).flat(), c.items)
  for (const l of lessonsOf(c)) assert.ok(l.length >= 5 && l.length <= 8, `${c.id} lesson size ${l.length}`)
  const pool = c.items.map(k => getItem(k))
  for (let s = 0; s < 60; s++) {
    const rng = seeded(c.id + s)
    const qs = [...makeQuiz(pool, 12, rng), ...pool.slice(0, 12).flatMap(i => ['name-it', 'find-it', 'brightest', 'meaning', 'home', 'colour'].map(t => makeQuestion(i, pool, t, rng)))]
    for (const q of qs) {
      n++
      assert.equal(q.options.filter(o => o.value === q.answer).length, 1, JSON.stringify(q))
      assert.equal(new Set(q.options.map(o => o.label)).size, q.options.length, JSON.stringify(q))
      assert.ok(q.options.length === 4 || q.options.length === 2)
    }
  }
}
assert.deepEqual(makeQuiz(collections[9].items.map(k => getItem(k)), 5, seeded('2026-12-23')), makeQuiz(collections[9].items.map(k => getItem(k)), 5, seeded('2026-12-23')))
const { cleanName, checkScore, MODES } = await import('../lib/world.ts')
for (const n of ['Nova', 'Zoé 7', 'Star-Kid', '星星', 'O’Neil']) assert.equal(cleanName(n), n)
for (const n of ['', '   ', '--', 'a@b.co', 'www.x.com', 'http://x', '0612345678', '<b>x</b>', 'x'.repeat(21), 5, null]) assert.equal(cleanName(n), null, String(n))
assert.deepEqual(checkScore({ name: ' Nova ', score: 500, mode: 'Daily Challenge' }), { name: 'Nova', score: 500, mode: 'Daily Challenge' })
for (const bad of [null, 'x', {}, { name: 'N', score: 501, mode: 'Daily Challenge' }, { name: 'N', score: 1.5, mode: 'Star Match' }, { name: 'N', score: '9', mode: 'Star Match' }, { name: 'N', score: 9, mode: 'toString' }]) assert.equal(checkScore(bad), null)
for (const c of collections) assert.ok(MODES[`Quiz: ${c.name}`] >= Math.min(12, c.items.length) * 150)
console.log(`ok: sky maths, time zones, and ${n} generated questions`)
