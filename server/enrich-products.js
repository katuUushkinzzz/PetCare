import { createPool } from './db.js'
import { getProductContent } from './product-content.js'

const pool = createPool()
try {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows } = await client.query(
      `SELECT p.sku, p.name, c.name AS category, b.name AS brand,
              ARRAY(SELECT t.name FROM public.product_pet_types AS pt
                    JOIN public.pet_types AS t ON t.id = pt.pet_type_id
                    WHERE pt.product_id = p.id ORDER BY t.name) AS "petTypes"
       FROM public.products AS p JOIN public.categories AS c ON c.id = p.category_id
       LEFT JOIN public.brands AS b ON b.id = p.brand_id
       WHERE p.is_active ORDER BY p.id`,
    )
    let updated = 0
    for (const product of rows) {
      const content = getProductContent(product)
      if (!content) continue
      const result = await client.query(
        `UPDATE public.products
         SET description = CASE WHEN btrim(description) = '' THEN $2 ELSE description END,
             attributes = $3::jsonb || attributes
         WHERE sku = $1 AND (btrim(description) = '' OR attributes IS DISTINCT FROM ($3::jsonb || attributes))`,
        [product.sku, content.description, content.attributes],
      )
      updated += result.rowCount
    }
    await client.query('COMMIT')
    console.log(`Products enriched: ${updated}.`)
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
} finally {
  await pool.end()
}
