import { productArticle } from '../src/productArticle.js'

export const needCartKey = `
  CASE WHEN p.sku LIKE 'help-%' THEN substring(p.sku FROM 6)
       ELSE 'need-' || n.id::text END
`

export async function listShelters(pool, send) {
  try {
    const { rows: shelters } = await pool.query(
      'SELECT id, name, description, city, address, photo_url AS photo FROM public.shelters ORDER BY id',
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
