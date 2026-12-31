import { query } from '@/lib/db'
import { checkScore, MODES, SQL } from '@/lib/world'

const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const failed = (e: unknown) => {
  console.error('leaderboard:', e)
  return reply({ error: 'The leaderboard is not available right now' }, 503)
}

export async function GET(request: Request) {
  const mode = new URL(request.url).searchParams.get('mode') ?? ''
  if (mode && !Object.hasOwn(MODES, mode)) return reply({ error: 'Unknown game' }, 400)
  try {
    const rows = await query(SQL.top, [mode])
    return rows ? reply(rows) : failed('no database connected')
  } catch (e) { return failed(e) }
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (origin && URL.canParse(origin) && new URL(origin).host !== request.headers.get('host')) return reply({ error: 'Not allowed' }, 403)
  const entry = checkScore(await request.json().catch(() => null))
  if (!entry) return reply({ error: 'That score could not be saved' }, 400)
  try {
    const rows = await query(SQL.save, [entry.name.toLowerCase(), entry.name, entry.mode, entry.score])
    return rows ? reply({ ok: true }, 201) : failed('no database connected')
  } catch (e) { return failed(e) }
}
