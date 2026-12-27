import { productArticle } from '../src/productArticle.js'
import { findSessionUser, readJson } from './auth.js'

export async function setFeaturedShelter(pool, request, send) {
  try {
    if (request.method !== 'PUT') return send(405, { error: 'Метод недоступен' })
    if ((await findSessionUser(pool, request))?.role !== 'admin') {
      return send(403, { error: 'Нужны права администратора' })
    }
    if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
      return send(415, { error: 'Ожидается JSON' })
    }
    const data = await readJson(request)
    if (!data || (data.shelterId !== null && !/^\d{1,18}$/.test(String(data.shelterId)))) {
      return send(400, { error: 'Выберите приют из списка' })
    }
    await pool.query(`INSERT INTO public.cart_shelter_setting (singleton, shelter_id)
      VALUES (true, $1) ON CONFLICT (singleton) DO UPDATE SET shelter_id = excluded.shelter_id`,
      [data.shelterId])
    return send(200, { shelterId: data.shelterId })
  } catch (error) {
    if (error.code === '23503') return send(400, { error: 'Приют отсутствует в списке' })
    return send(500, { error: 'Не удалось сохранить выбор приюта' })
  }
}

export async function addShelterNeed(pool, request, send) {
  if (request.method !== 'POST') return send(405, { error: 'Метод недоступен' })
  if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
    return send(415, { error: 'Ожидается JSON' })
  }
  try {
    if ((await findSessionUser(pool, request))?.role !== 'admin') {
      return send(403, { error: 'Нужны права администратора' })
    }
    const { shelterId, sku, quantity } = await readJson(request) ?? {}
    if (!/^\d{1,18}$/.test(shelterId) || typeof sku !== 'string' ||
        !Number.isInteger(quantity) || quantity < 1 || quantity > 2147483647) {
      return send(400, { error: 'Проверьте приют, товар и количество' })
    }
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      const { rows: [item] } = await client.query(`
        SELECT p.id FROM products p CROSS JOIN shelters s
        WHERE s.id = $1 AND p.sku = $2 AND p.is_active AND p.sku NOT LIKE 'help-%'
        FOR UPDATE OF s, p`, [shelterId, sku])
      if (!item) {
        await client.query('ROLLBACK')
        return send(400, { error: 'Приют или товар недоступен' })
      }
      const result = await client.query(`
        INSERT INTO shelter_needs (shelter_id, product_id, target_quantity)
        SELECT $1, $2, $3 WHERE NOT EXISTS (
          SELECT 1 FROM shelter_needs WHERE shelter_id=$1 AND product_id=$2
          AND received_quantity < target_quantity
        ) RETURNING id`, [shelterId, item.id, quantity])
      await client.query('COMMIT')
      if (!result.rowCount) return send(409, { error: 'У приюта уже есть открытая потребность в этом товаре' })
      return send(201, result.rows[0])
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  } catch {
    return send(500, { error: 'Не удалось добавить потребность' })
  }
}

export const needCartKey = `
  CASE WHEN p.sku LIKE 'help-%' THEN substring(p.sku FROM 6)
       ELSE 'need-' || n.id::text END
`

export async function listShelters(pool, send) {
  try {
    const { rows: shelters } = await pool.query(
      `SELECT s.id, s.name, s.description, s.city, s.address, s.photo_url AS photo,
              EXISTS (SELECT 1 FROM public.cart_shelter_setting WHERE shelter_id = s.id) AS featured
       FROM public.shelters s ORDER BY s.id`,
    )
    const { rows: needs } = await pool.query(
      `SELECT n.id AS "needId", ${needCartKey} AS id, n.shelter_id AS shelter,
              p.sku, p.id AS "productId",
              p.name, p.price::double precision AS price,
              n.target_quantity AS goal, n.received_quantity AS received,
              n.reserved_quantity AS reserved,
              LEAST(n.target_quantity - n.received_quantity - n.reserved_quantity,
                    COALESCE(i.quantity - i.reserved_quantity, n.target_quantity)) AS available,
              (SELECT image_url FROM public.product_images WHERE product_id = p.id ORDER BY sort_order LIMIT 1) AS image
       FROM public.shelter_needs AS n
       JOIN public.products AS p ON p.id = n.product_id
       LEFT JOIN public.inventory AS i ON i.product_id = p.id
       WHERE p.is_active ORDER BY n.id`,
    )
    return send(200, {
      shelters,
      needs: needs.map(({ sku, productId, ...need }) => ({ ...need, article: productArticle(sku, productId) })),
    })
  } catch (error) {
    console.error('Shelters error:', error.code ?? error.name)
    return send(500, { error: 'Не удалось загрузить список приютов' })
  }
}
