import { readFile } from 'node:fs/promises'
import { createPool } from './db.js'

const pool = createPool()
try {
  for (const migration of [
    '001-auth-sessions.sql', '002-pet-reported-age.sql', '003-order-recipient-phone.sql', '004-order-fulfillment.sql',
    '005-order-payment-method.sql', '006-customer-order-number.sql', '007-cart-featured-shelter.sql',
  ]) {
    const sql = await readFile(new URL('./db/' + migration, import.meta.url), 'utf8')
    await pool.query(sql)
  }
  console.log('PetCare schema is up to date.')
} finally {
  await pool.end()
}
