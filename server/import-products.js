import { createServer } from 'vite'
import { createPool } from './db.js'

const hitCategories = [
  'Миски и поилки', 'Одежда', 'Товары для прогулок', 'Корма',
  'Миски и поилки', 'Корма', 'Лежанки и домики', 'Корма',
]
const hitPets = ['Кошки', 'Собаки', 'Собаки', 'Кошки', 'Собаки', 'Собаки', 'Собаки', 'Собаки']
const pool = createPool()
try {
  const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false } })
  try {
    const { productById } = await vite.ssrLoadModule('/src/productById.js')
    const client = await pool.connect()
    let inserted = 0
    let skippedWithoutPrice = 0
    try {
      await client.query('BEGIN')
      for (const [sku, product] of productById) {
        const price = product.amount ?? product.price
        if (price == null) {
          skippedWithoutPrice++
          continue
        }

        const category = product.category ?? hitCategories[product.id - 1]
        const pet = product.pet ?? hitPets[product.id - 1]
        await client.query('INSERT INTO public.categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [category])
        if (product.brand) {
          await client.query('INSERT INTO public.brands (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [product.brand])
        }

        const { rows: [savedProduct] } = await client.query(
          `INSERT INTO public.products (sku, name, category_id, brand_id, price, description, attributes)
           VALUES ($1, $2, (SELECT id FROM public.categories WHERE name = $3),
                   (SELECT id FROM public.brands WHERE name = $4), $5, $6, $7)
           ON CONFLICT (sku) DO NOTHING
           RETURNING id`,
          [String(sku), product.name, category, product.brand ?? null, price,
            product.description ?? '', product.characteristics ?? {}],
        )
        if (!savedProduct) continue

        if (pet) {
          await client.query('INSERT INTO public.pet_types (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [pet])
          await client.query(
            'INSERT INTO public.product_pet_types (product_id, pet_type_id) SELECT $1, id FROM public.pet_types WHERE name = $2',
            [savedProduct.id, pet],
          )
        }
        if (product.image?.startsWith('/src/assets/')) {
          await client.query(
            'INSERT INTO public.product_images (product_id, image_url) VALUES ($1, $2)',
            [savedProduct.id, product.image.replace('/src/assets/', '/api/product-images/')],
          )
        }
        inserted++
      }
      await client.query('COMMIT')
      console.log(`Products added: ${inserted}. Skipped without price: ${skippedWithoutPrice}.`)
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
