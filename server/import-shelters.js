import { createServer } from 'vite'
import { createPool } from './db.js'

const pool = createPool()
try {
  const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false } })
  try {
    const { shelters, needs } = await vite.ssrLoadModule('/src/shelterNeeds.js')
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      await client.query('LOCK TABLE public.shelters, public.shelter_needs IN SHARE ROW EXCLUSIVE MODE')
      await client.query("INSERT INTO public.categories (name) VALUES ('Корма') ON CONFLICT (name) DO NOTHING")
      const ids = new Map()
      for (const shelter of shelters) {
        const { rows: [existing] } = await client.query(
          'SELECT id FROM public.shelters WHERE name = $1 AND address = $2 ORDER BY id LIMIT 1',
          [shelter.name, shelter.address],
        )
        const { rows: [saved] } = existing ? { rows: [existing] } : await client.query(
          `INSERT INTO public.shelters (name, description, city, address, photo_url)
           VALUES ($1, $2, $3, $4, $5) RETURNING id`,
          [shelter.name, shelter.description, shelter.id === 'west' ? 'Ростов-на-Дону' : 'Москва',
            shelter.address, shelter.photo.replace('/src/assets/', '/api/shelter-images/')],
        )
        ids.set(shelter.id, saved.id)
      }

      for (const need of needs) {
        const sku = 'help-' + need.id
        await client.query(
          `INSERT INTO public.products (sku, name, category_id, price)
           VALUES ($1, $2, (SELECT id FROM public.categories WHERE name = 'Корма'), $3)
           ON CONFLICT (sku) DO NOTHING`, [sku, need.name, need.price],
        )
        await client.query(
          `INSERT INTO public.product_images (product_id, image_url)
           SELECT id, $2 FROM public.products WHERE sku = $1 ON CONFLICT (product_id, sort_order) DO NOTHING`,
          [sku, need.image.replace('/src/assets/', '/api/product-images/')],
        )
        await client.query(
          `INSERT INTO public.shelter_needs (shelter_id, product_id, target_quantity)
           SELECT $1, p.id, 20 FROM public.products AS p WHERE p.sku = $2
           AND NOT EXISTS (SELECT 1 FROM public.shelter_needs WHERE shelter_id = $1 AND product_id = p.id)`,
          [ids.get(need.shelter), sku],
        )
      }
      await client.query('COMMIT')
      console.log(`Shelters processed: ${ids.size}. Needs processed: ${needs.length}.`)
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  } finally {
    await vite.close()
  }
} finally {
  await pool.end()
}
