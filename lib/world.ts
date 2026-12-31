import { collections } from '@/data/collections'

/** Everything that can put a score on the worldwide board, with the highest score that is possible. */
export const MODES: Record<string, number> = {
  ...Object.fromEntries(collections.map(c => [`Quiz: ${c.name}`, Math.min(12, c.items.length) * 150])),
  'Connect the Stars': 1600,
  'Star Match': 2000,
  'Speed Round': 13000,
  'Star Dash': 26000,
  'Daily Challenge': 500,
}

export interface WorldScore { name: string; score: number; mode: string; date: string }

/** Nicknames only: no links, email addresses or phone numbers. Returns null when a name can't be shown. */
export function cleanName(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const name = value.normalize('NFC').trim().replace(/\s+/g, ' ')
  if (!/^[\p{L}\p{M}\p{N} '’_-]{1,20}$/u.test(name) || !/[\p{L}\p{N}]/u.test(name)) return null
  if (name.replace(/\D/g, '').length > 5) return null
  return name
}

export function checkScore(body: unknown): { name: string; score: number; mode: string } | null {
  if (!body || typeof body !== 'object') return null
  const { name: rawName, score, mode } = body as Record<string, unknown>
  const name = cleanName(rawName)
  if (!name || typeof mode !== 'string' || !Object.hasOwn(MODES, mode)) return null
  if (typeof score !== 'number' || !Number.isInteger(score) || score < 1 || score > MODES[mode]) return null
  return { name, score, mode }
}

export const SQL = {
  // One row per player and game, so the table stays small.
  create: `CREATE TABLE IF NOT EXISTS scores (
    name_key TEXT NOT NULL, name TEXT NOT NULL, mode TEXT NOT NULL, score INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (name_key, mode))`,
  save: `INSERT INTO scores (name_key, name, mode, score) VALUES ($1, $2, $3, $4)
    ON CONFLICT (name_key, mode) DO UPDATE SET name = EXCLUDED.name, score = EXCLUDED.score, created_at = now()
    WHERE EXCLUDED.score > scores.score`,
  top: `SELECT name, score, mode, to_char(created_at, 'YYYY-MM-DD') AS date FROM (
      SELECT DISTINCT ON (name_key) * FROM scores WHERE $1::text = '' OR mode = $1 ORDER BY name_key, score DESC, created_at
    ) best ORDER BY score DESC, created_at LIMIT 20`,
}
