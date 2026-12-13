import { randomUUID } from 'node:crypto'
import { findSessionUser, readJson } from './auth.js'

export async function adminProducts(pool, request, response, send) {
  response.setHeader('Cache-Control', 'no-store')
  try {
    const user = await findSessionUser(pool, request)
    if (user?.role !== 'admin') return send(403, { error: 'Нужны права администратора' })
    if (request.method === 'GET') {
      const { rows: [data] } = await pool.query(`
        SELECT (SELECT count(*) FROM users WHERE role='customer') AS customers,
               count(*) AS orders,
               count(*) FILTER (WHERE status='completed') AS completed,
               (SELECT coalesce(sum(line_total),0) FROM order_items i JOIN orders o ON i.order_id=o.id
                WHERE o.status='completed' AND i.need_id IS NULL) AS sales,
               (SELECT coalesce(sum(received_quantity),0) FROM shelter_needs) AS received,
               ARRAY(SELECT name FROM categories ORDER BY name) AS categories,
               ARRAY(SELECT name FROM pet_types ORDER BY name) AS pets
        FROM orders`)
      return send(200, data)
    }
    if (!['POST', 'PATCH'].includes(request.method)) return send(405, { error: 'Метод недоступен' })
    if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
      return send(415, { error: 'Ожидается JSON' })
    }
    const data = await readJson(request)
    const editing = request.method === 'PATCH'
    const fields = ['name', 'category', 'brand', 'description', 'imageUrl', 'price']
    if (!data || fields.some(key => typeof data[key] !== 'string') ||
        !data.name.trim() || !data.category || data.name.length > 200 ||
        !/^\d{1,10}(\.\d{1,2})?$/.test(data.price) || Number(data.price) <= 0 ||
        !Array.isArray(data.pets) || data.pets.some(pet => typeof pet !== 'string') ||
        (editing && typeof data.sku !== 'string') ||
        (data.imageUrl && !/^\/api\/product-images\/[\w/-]+\.(jpg|png|webp)$/.test(data.imageUrl) &&
          !(URL.canParse(data.imageUrl) && new URL(data.imageUrl).protocol === 'https:'))) {
      return send(400, { error: 'Проверьте название, цену и ссылку на фото' })
    }
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      const brand = data.brand.trim()
      if (brand) await client.query('INSERT INTO brands(name) VALUES ($1) ON CONFLICT DO NOTHING', [brand])
      const values = [data.name.trim(), data.price, data.description.trim(), data.category, brand,
        editing ? data.sku : 'custom-' + randomUUID()]
      const { rows: [product] } = await client.query(editing
        ? `UPDATE products SET name=$1, price=$2, description=$3,
             category_id=(SELECT id FROM categories WHERE name=$4),
             brand_id=(SELECT id FROM brands WHERE name=$5),
             old_price=CASE WHEN old_price > $2 THEN old_price END
           WHERE sku=$6 AND sku NOT LIKE 'help-%' AND is_active RETURNING id,sku`
        : `INSERT INTO products(name,price,description,category_id,brand_id,sku)
           VALUES ($1,$2,$3,(SELECT id FROM categories WHERE name=$4),
             (SELECT id FROM brands WHERE name=$5),$6) RETURNING id,sku`, values)
      if (!product) {
        await client.query('ROLLBACK')
        return send(404, { error: 'Товар недоступен' })
      }
      await client.query('DELETE FROM product_pet_types WHERE product_id=$1', [product.id])
      const links = await client.query(
        'INSERT INTO product_pet_types(product_id,pet_type_id) SELECT $1,id FROM pet_types WHERE name=ANY($2::text[])',
        [product.id, data.pets])
      if (links.rowCount !== data.pets.length) {
        await client.query('ROLLBACK')
        return send(400, { error: 'Проверьте виды питомцев' })
      }
      if (data.imageUrl) {
        await client.query(`INSERT INTO product_images(product_id,image_url,sort_order) VALUES ($1,$2,0)
          ON CONFLICT(product_id,sort_order) DO UPDATE SET image_url=excluded.image_url`, [product.id, data.imageUrl])
      } else {
        await client.query('DELETE FROM product_images WHERE product_id=$1 AND sort_order=0', [product.id])
      }
      await client.query('COMMIT')
      return send(200, product)
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  } catch (error) {
    console.error('Admin products:', error.code ?? error.name)
    return send(500, { error: 'Не удалось обработать данные товаров' })
  }
}
