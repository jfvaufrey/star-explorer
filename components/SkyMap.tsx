'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import raw from '@/data/sky-map.json'
import { constellationById, constellations } from '@/data/constellations'
import { altAz, dome, siderealTime, whereToLook, zonedTime } from '@/lib/astro'
import { STAR_COLOURS } from '@/lib/sky'
import { localDate } from '@/lib/store'
import { Figure } from './Figure'

const sky = raw as unknown as { stars: [number, number, number, number][]; constellations: Record<string, { c: [number, number]; l: [number, number][][] }> }

interface Place { name: string; lat: number; lon: number; tz: string }
const PLACES: Place[] = [
  { name: 'Anchorage', lat: 61.2, lon: -149.9, tz: 'America/Anchorage' },
  { name: 'Cairo', lat: 30.0, lon: 31.2, tz: 'Africa/Cairo' },
  { name: 'Cape Town', lat: -33.9, lon: 18.4, tz: 'Africa/Johannesburg' },
  { name: 'Chicago', lat: 41.9, lon: -87.6, tz: 'America/Chicago' },
  { name: 'Denver', lat: 39.7, lon: -105.0, tz: 'America/Denver' },
  { name: 'London', lat: 51.5, lon: -0.1, tz: 'Europe/London' },
  { name: 'Los Angeles', lat: 34.1, lon: -118.2, tz: 'America/Los_Angeles' },
  { name: 'Mexico City', lat: 19.4, lon: -99.1, tz: 'America/Mexico_City' },
  { name: 'Mumbai', lat: 19.1, lon: 72.9, tz: 'Asia/Kolkata' },
  { name: 'Nairobi', lat: -1.3, lon: 36.8, tz: 'Africa/Nairobi' },
  { name: 'New York', lat: 40.7, lon: -74.0, tz: 'America/New_York' },
  { name: 'Paris', lat: 48.9, lon: 2.4, tz: 'Europe/Paris' },
  { name: 'São Paulo', lat: -23.6, lon: -46.6, tz: 'America/Sao_Paulo' },
  { name: 'Singapore', lat: 1.4, lon: 103.8, tz: 'Asia/Singapore' },
  { name: 'Sydney', lat: -33.9, lon: 151.2, tz: 'Australia/Sydney' },
  { name: 'Tokyo', lat: 35.7, lon: 139.7, tz: 'Asia/Tokyo' },
]
const myZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone
const clock = (h: number) => { const t = h % 24; return `${Math.floor(t) % 12 || 12}:${t % 1 ? '30' : '00'} ${t < 12 ? 'am' : 'pm'}` }

export function SkyMap() {
  const [place, setPlace] = useState<Place>(() => PLACES.find(p => p.tz === myZone()) ?? PLACES.find(p => p.name === 'New York')!)
  const [date, setDate] = useState(() => localDate())
  const [hour, setHour] = useState(21)
  const [picked, setPicked] = useState<string | null>(null)
  const [geo, setGeo] = useState<'idle' | 'asking' | 'no'>('idle')
  const canvas = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState(0)

  const lst = siderealTime(zonedTime(date, hour, place.tz), place.lon)

  const up = useMemo(() => constellations.map(c => {
    const [ra, dec] = sky.constellations[c.id].c
    return { ...c, ...altAz(ra, dec, lst, place.lat) }
  }).filter(c => c.alt > 8).sort((a, b) => b.alt - a.alt), [lst, place.lat])

  useEffect(() => {
    const el = canvas.current!
    const o = new ResizeObserver(() => setSize(el.clientWidth))
    o.observe(el)
    return () => o.disconnect()
  }, [])

  useEffect(() => {
    const el = canvas.current!
    if (!size) return
    const dpr = window.devicePixelRatio || 1
    el.width = el.height = size * dpr
    const g = el.getContext('2d')!
    g.scale(dpr, dpr)
    const mid = size / 2, R = mid - 22
    const at = (ra: number, dec: number) => {
      const p = altAz(ra, dec, lst, place.lat)
      const [x, y] = dome(p.alt, p.az)
      return { x: mid + x * R, y: mid + y * R, alt: p.alt }
    }
    const font = getComputedStyle(document.body).fontFamily
    const bg = g.createRadialGradient(mid, mid, 0, mid, mid, R)
    bg.addColorStop(0, '#0a1230'); bg.addColorStop(0.75, '#101c48'); bg.addColorStop(1, '#22356f')
    g.fillStyle = bg
    g.beginPath(); g.arc(mid, mid, R, 0, 7); g.fill()
    g.save(); g.clip()
    for (const [id, c] of Object.entries(sky.constellations)) {
      const on = id === picked
      g.strokeStyle = on ? '#ffd84a' : 'rgba(143,180,255,.42)'
      g.lineWidth = on ? 2.5 : 1
      for (const path of c.l) for (let i = 1; i < path.length; i++) {
        const a = at(...path[i - 1]), b = at(...path[i])
        if (a.alt < -8 || b.alt < -8) continue // the rim hides the rest
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke()
      }
    }
    const k = Math.min(1.15, size / 560)
    for (const [ra, dec, mag, col] of sky.stars) {
      const p = at(ra, dec)
      if (p.alt < 0) continue
      g.fillStyle = STAR_COLOURS[col]
      g.beginPath(); g.arc(p.x, p.y, Math.max(0.6, 3.6 - mag * 0.68) * k, 0, 7); g.fill()
    }
    g.restore()
    g.textAlign = 'center'; g.textBaseline = 'middle'
    // Names: highest first, skipping any that would overlap one already written
    const boxes: number[][] = []
    const px = size < 480 ? 10 : 12
    for (const c of [...up].sort((a, b) => Number(b.id === picked) - Number(a.id === picked))) {
      const [x, y] = dome(c.alt, c.az)
      g.font = `${c.id === picked ? 800 : 600} ${c.id === picked ? px + 3 : px}px ${font}`
      const w = g.measureText(c.name).width / 2 + 3
      const X = mid + x * R, Y = mid + y * R
      if (Math.hypot(Math.abs(X - mid) + w, Y - mid) > R) continue
      if (boxes.some(b => Math.abs(b[0] - X) < b[2] + w && Math.abs(b[1] - Y) < px + 4)) continue
      boxes.push([X, Y, w])
      g.lineWidth = 3; g.strokeStyle = 'rgba(7,12,32,.85)'; g.strokeText(c.name, X, Y)
      g.fillStyle = c.id === picked ? '#ffd84a' : '#dfe8ff'; g.fillText(c.name, X, Y)
    }
    g.font = `800 15px ${font}`; g.fillStyle = '#ffd84a'
    for (const [t, az] of [['N', 0], ['E', 90], ['S', 180], ['W', 270]] as const) {
      const [x, y] = dome(0, az)
      g.fillText(t, mid + x * (R + 12), mid + y * (R + 12))
    }
  }, [size, lst, place.lat, picked, up])

  const onTap = (e: React.MouseEvent) => {
    const box = canvas.current!.getBoundingClientRect()
    const R = box.width / 2 - 22
    const x = (e.clientX - box.left - box.width / 2) / R, y = (e.clientY - box.top - box.width / 2) / R
    if (Math.hypot(x, y) > 1) return
    let best: string | null = null, near = 0.12
    const visible = new Set(up.map(c => c.id))
    for (const [id, c] of Object.entries(sky.constellations)) {
      if (!visible.has(id)) continue
      for (const [ra, dec] of [c.c, ...c.l.flat()]) {
        const p = altAz(ra, dec, lst, place.lat)
        if (p.alt < 0) continue
        const [px, py] = dome(p.alt, p.az)
        const d = Math.hypot(px - x, py - y)
        if (d < near) { near = d; best = id }
      }
    }
    setPicked(best)
  }

  const locate = () => {
    if (!navigator.geolocation) return setGeo('no')
    setGeo('asking')
    navigator.geolocation.getCurrentPosition(
      p => { setPlace({ name: 'My location', lat: p.coords.latitude, lon: p.coords.longitude, tz: myZone() }); setGeo('idle') },
      () => setGeo('no'), { timeout: 10000 })
  }

  const sel = up.find(c => c.id === picked)
  const info = picked ? constellationById.get(picked) : null
  const field = 'mt-1 w-full rounded-xl border border-white/20 bg-navy-950 px-3 py-2.5 font-bold'
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <canvas ref={canvas} onClick={onTap} role="img" aria-label={`Sky map. ${up.length} constellations are up. Use the list of names to pick one.`} className="mx-auto aspect-square w-full max-w-2xl cursor-pointer" />
      <div className="grid gap-4">
        <div className="panel grid gap-4 p-5">
          <label className="text-sm text-white/75">Time: <strong className="text-base text-gold">{clock(hour)}</strong>
            <input type="range" min={17} max={30} step={0.5} value={hour} aria-valuetext={clock(hour)} onChange={e => setHour(Number(e.target.value))} className="mt-2 w-full accent-gold" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="min-w-0 text-sm text-white/75">Night of
              <input type="date" value={date} onChange={e => e.target.value && setDate(e.target.value)} className={field} />
            </label>
            <label className="min-w-0 text-sm text-white/75">Near
              <select value={place.name} onChange={e => setPlace(PLACES.find(p => p.name === e.target.value)!)} className={field}>
                {place.name === 'My location' && <option>My location</option>}
                {PLACES.map(p => <option key={p.name}>{p.name}</option>)}
              </select>
            </label>
          </div>
          <div>
            <button type="button" onClick={locate} disabled={geo === 'asking'} className="btn-quiet w-full">{geo === 'asking' ? 'Finding you…' : 'Use my location'}</button>
            <p className="mt-2 text-sm text-white/70" aria-live="polite">{geo === 'no' ? 'We could not get your location. Pick the closest city instead.' : 'Your location stays on this device.'}</p>
          </div>
        </div>
        <div aria-live="polite" className="order-first empty:hidden lg:order-none">
          {info && (
            <div className="panel p-5">
              <div className="flex items-center gap-4">
                <Figure id={info.id} label="" field={false} className="size-20 shrink-0 rounded-2xl bg-navy-950" />
                <div><h2 className="text-2xl">{info.name}</h2><p className="text-gold">{info.meaning}</p></div>
              </div>
              <p className="mt-3 text-lg font-bold">{sel ? whereToLook(sel.alt, sel.az) : 'It is not up at this time. Try moving the clock.'}</p>
              <p className="mt-2 text-white/80">{info.fact}</p>
            </div>
          )}
        </div>
        <details className="panel p-5">
          <summary className="font-bold">{up.length} constellations are up. Show the list</summary>
          <ul className="mt-3 flex flex-wrap gap-2">
            {up.map(c => <li key={c.id}><button type="button" aria-pressed={c.id === picked} onClick={() => setPicked(c.id)} className={`rounded-xl px-3 py-1.5 text-sm font-bold ${c.id === picked ? 'bg-gold text-navy-950' : 'bg-white/10 hover:bg-white/20'}`}>{c.name}</button></li>)}
          </ul>
        </details>
        <p className="text-sm text-white/70">East and west look swapped? Hold the map over your head with N pointing north, and they line up. The Moon and planets are not shown. New here? <Link href="/learn/famous" className="text-gold underline">Learn the famous ones first</Link>.</p>
      </div>
    </div>
  )
}
