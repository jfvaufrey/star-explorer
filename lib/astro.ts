const D = Math.PI / 180

/** Local sidereal time in degrees, for a moment and a longitude (east positive). */
export function siderealTime(when: Date, lon: number) {
  const days = when.getTime() / 86400000 + 2440587.5 - 2451545
  return (((280.46061837 + 360.98564736629 * days + lon) % 360) + 360) % 360
}

/** Where a star is: altitude above the horizon and compass direction (0 north, 90 east), in degrees. */
export function altAz(ra: number, dec: number, lst: number, lat: number) {
  const h = (lst - ra) * D, d = dec * D, p = lat * D
  const alt = Math.asin(Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(h))
  const az = Math.atan2(-Math.cos(d) * Math.sin(h), Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.cos(h) * Math.sin(p))
  return { alt: alt / D, az: (az / D + 360) % 360 }
}

/** Dome projection: center is straight up, radius 1 is the horizon, north up, east left. */
export function dome(alt: number, az: number): [number, number] {
  const r = Math.tan(((90 - alt) / 2) * D)
  return [-r * Math.sin(az * D), -r * Math.cos(az * D)]
}

const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
export function whereToLook(alt: number, az: number) {
  if (alt > 75) return 'Look almost straight up!'
  const height = alt > 50 ? 'high up' : alt > 25 ? 'about halfway up' : 'low, near the horizon'
  return `Face ${DIRS[Math.round(az / 45) % 8]} and look ${height}.`
}

/** The moment when clocks in a time zone show this date and hour. Hours past 24 run into the next day. */
export function zonedTime(date: string, hour: number, timeZone: string) {
  const [y, m, d] = date.split('-').map(Number)
  const wall = Date.UTC(y, m - 1, d) + hour * 3600000
  const offset = (t: number) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
      .formatToParts(t).map(x => [x.type, Number(x.value)]))
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(t / 60000) * 60000
  }
  const guess = wall - offset(wall)
  return new Date(wall - offset(guess))
}
