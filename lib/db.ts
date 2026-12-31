import { neon } from '@neondatabase/serverless'
import { SQL } from './world'

let ready: Promise<unknown> | null = null

/** Runs a query, creating the table the first time. Returns null when no database is connected. */
export async function query(text: string, params: unknown[]) {
  if (!process.env.DATABASE_URL) return null
  const sql = neon(process.env.DATABASE_URL)
  ready ??= sql.query(SQL.create).catch(e => { ready = null; throw e })
  await ready
  return sql.query(text, params)
}
