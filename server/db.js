import { Pool } from 'pg'

export function createPool() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString && (!process.env.PGDATABASE || !process.env.PGPASSWORD)) {
    throw new Error('Set PGDATABASE and PGPASSWORD in .env before starting the PetCare API.')
  }

  return new Pool({ connectionString, connectionTimeoutMillis: 5000 })
}
