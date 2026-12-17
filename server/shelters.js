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
