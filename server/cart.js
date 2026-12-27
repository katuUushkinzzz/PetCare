import { findSessionUser, readJson } from './auth.js'
import { needCartKey } from './shelters.js'
import { maxProductQuantity, quantityLimitMessage } from '../src/cartLimits.js'

export function createCartHandler(pool) {
  return async function handleCart(path, request, response, send) {
    response.setHeader('Cache-Control', 'no-store')
    const item = /^\/api\/cart\/items\/([a-zA-Z0-9_-]{1,128})$/.exec(path)
    const help = /^\/api\/cart\/needs\/([1-9]\d{0,18})$/.exec(path)
    const needId = help?.[1] ?? null
    const method = item || help ? 'PATCH' : path === '/api/cart' ? 'GET' : null
    if (!method) return send(404, { error: 'Страница не найдена' })
    if (request.method !== method) {
      response.setHeader('Allow', method)
      return send(405, { error: 'Метод не поддерживается' })
    }
    if (method === 'PATCH' && request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
      return send(415, { error: 'Ожидается запрос в формате JSON' })
    }

    try {
      const user = await findSessionUser(pool, request)
      if (!user) return send(401, { error: 'Войдите снова, чтобы пользоваться корзиной' })

      if (method === 'GET') {
        const { rows } = await pool.query(
          `SELECT CASE WHEN n.id IS NULL THEN p.sku ELSE ${needCartKey} END AS sku, i.quantity
           FROM public.carts AS c
           JOIN public.cart_items AS i ON i.cart_id = c.id
           JOIN public.products AS p ON p.id = i.product_id
           LEFT JOIN public.shelter_needs AS n ON n.id = i.need_id
           WHERE c.user_id = $1 ORDER BY i.id`, [user.id],
        )
        return send(200, { items: rows })
      }

      const { change, remove } = (await readJson(request)) ?? {}
      const removing = remove === true
      if (needId && BigInt(needId) > 9223372036854775807n) {
        return send(404, { error: 'Потребность не найдена' })
      }
      if (!removing && (!Number.isInteger(change) || !change || Math.abs(change) > 2147483647)) {
        return send(400, { error: 'Укажите корректное количество товара' })
      }

      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        const effectiveChange = removing ? -1 : change
        const { rows: [product] } = needId
          ? await client.query(
            `SELECT p.id, ${needCartKey} AS sku,
                    LEAST(n.target_quantity - n.received_quantity - n.reserved_quantity,
                          COALESCE(s.quantity - s.reserved_quantity, n.target_quantity)) AS available
             FROM public.shelter_needs AS n
             JOIN public.products AS p ON p.id = n.product_id
             LEFT JOIN public.inventory AS s ON s.product_id = p.id
             WHERE n.id = $1 AND (p.is_active OR $2 < 0)`, [needId, effectiveChange],
          )
          : await client.query(
            "SELECT id, sku FROM public.products WHERE sku = $1 AND sku NOT LIKE 'help-%' AND (is_active OR $2 < 0)",
            [item[1], effectiveChange],
          )
        if (!product) {
          await client.query('ROLLBACK')
          return send(404, { error: needId ? 'Потребность недоступна' : 'Этот товар пока недоступен для покупки' })
        }

        await client.query('INSERT INTO public.carts (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING', [user.id])
        const { rows: [cart] } = await client.query(
          'SELECT id FROM public.carts WHERE user_id = $1 FOR UPDATE', [user.id],
        )
        const { rows: [line] } = await client.query(
          `SELECT id, quantity FROM public.cart_items WHERE cart_id = $1 AND product_id = $2
           AND need_id IS NOT DISTINCT FROM $3::bigint`, [cart.id, product.id, needId],
        )
        const quantity = removing ? 0 : Math.max(0, (line?.quantity ?? 0) + change)
        if (!needId && effectiveChange > 0 && quantity > maxProductQuantity) {
          await client.query('ROLLBACK')
          return send(409, { error: quantityLimitMessage })
        }
        if (needId && effectiveChange > 0 && quantity > product.available) {
          await client.query('ROLLBACK')
          return send(409, { error: 'Для этой потребности доступно меньше упаковок' })
        }
        if (quantity > 2147483647) {
          await client.query('ROLLBACK')
          return send(400, { error: 'Укажите меньшее количество товара' })
        }
        if (line && quantity === 0) {
          await client.query('DELETE FROM public.cart_items WHERE id = $1', [line.id])
        } else if (line) {
          await client.query('UPDATE public.cart_items SET quantity = $2 WHERE id = $1', [line.id, quantity])
        } else if (quantity > 0) {
          await client.query(
            'INSERT INTO public.cart_items (cart_id, product_id, quantity, need_id) VALUES ($1, $2, $3, $4)',
            [cart.id, product.id, quantity, needId],
          )
        }
        await client.query('COMMIT')
        return send(200, { sku: product.sku, quantity })
      } catch (error) {
        await client.query('ROLLBACK')
        throw error
      } finally {
        client.release()
      }
    } catch (error) {
      console.error('Cart error:', error.code ?? error.name)
      return send(500, { error: 'Не удалось сохранить или загрузить корзину' })
    }
  }
}
