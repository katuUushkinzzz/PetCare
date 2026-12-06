import { readFile } from 'node:fs/promises'
import { createPool } from './db.js'

const pool = createPool()
try {
  const sql = await readFile(new URL('./db/001-auth-sessions.sql', import.meta.url), 'utf8')
  await pool.query(sql)
  console.log('Auth sessions schema is ready.')
} finally {
  await pool.end()
}
