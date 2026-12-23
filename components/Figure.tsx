import { figureOf, starInfo, STAR_COLOURS, type Dot } from '@/lib/sky'

export const radius = (mag: number) => Math.max(0.45, 2.5 - mag * 0.42)

export function Star({ dot, dim }: { dot: Dot; dim?: boolean }) {
  const [x, y, mag, colour] = dot
  const r = radius(mag)
  return (
    <g opacity={dim ? 0.45 : 1}>
      {mag < 2.2 && !dim && <circle cx={x} cy={y} r={r * 2.2} fill={STAR_COLOURS[colour]} opacity={0.16} />}
      <circle cx={x} cy={y} r={dim ? r * 0.75 : r} fill={STAR_COLOURS[colour]} />
    </g>
  )
}

interface Props {
  id: string
  /** Text for screen readers. Must not give away a quiz answer. */
  label: string
  lines?: boolean
  field?: boolean
  /** Animate the lines being drawn */
  draw?: boolean
  /** Bright star to circle */
  star?: string
  className?: string
  lineColour?: string
}

export function Figure({ id, label, lines = true, field = true, draw, star, className, lineColour = '#8fb4ff' }: Props) {
  const f = figureOf(id)
  const ring = star ? starInfo(star) : null
  // The circled star may not be part of the line drawing, so make sure it is always visible.
  const extra = ring && !f.dots.some(d => Math.hypot(d[0] - ring.x, d[1] - ring.y) < 0.3)
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={label} className={className}>
      {field && f.field.map((d, i) => <Star key={i} dot={d} dim />)}
      {lines && (
        <g className={draw ? 'draw' : undefined} stroke={lineColour} strokeWidth={0.7} strokeLinecap="round" opacity={0.75}>
          {f.edges.map(([a, b], i) => (
            <line key={i} pathLength={1} x1={f.dots[a][0]} y1={f.dots[a][1]} x2={f.dots[b][0]} y2={f.dots[b][1]}
              style={draw ? { animationDelay: `${(i * 0.9) / f.edges.length}s` } : undefined} />
          ))}
        </g>
      )}
      {f.dots.map((d, i) => <Star key={i} dot={d} />)}
      {ring && extra && <Star dot={[ring.x, ring.y, ring.mag, ring.colour]} />}
      {ring && <circle cx={ring.x} cy={ring.y} r={6} fill="none" stroke="#ffd84a" strokeWidth={1} />}
    </svg>
  )
}
