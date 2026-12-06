import { findSessionUser, readJson } from './auth.js'

export function createCartHandler(pool) {
  return async function handleCart(path, request, response, send) {
    response.setHeader('Cache-Control', 'no-store')
    const item = /^\/api\/cart\/items\/([a-zA-Z0-9_-]{1,128})$/.exec(path)
    const method = item ? 'PATCH' : path === '/api/cart' ? 'GET' : null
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
          `SELECT p.sku, i.quantity
           FROM public.carts AS c
           JOIN public.cart_items AS i ON i.cart_id = c.id
           JOIN public.products AS p ON p.id = i.product_id
           WHERE c.user_id = $1 AND i.need_id IS NULL ORDER BY i.id`, [user.id],
        )
        return send(200, { items: rows })
      }

      const { change, remove } = (await readJson(request)) ?? {}
      const removing = remove === true
      if (!removing && (!Number.isInteger(change) || !change || Math.abs(change) > 2147483647)) {
        return send(400, { error: 'Укажите корректное количество товара' })
      }

      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        const { rows: [product] } = await client.query(
          'SELECT id FROM public.products WHERE sku = $1 AND (is_active OR $2 < 0)',
          [item[1], removing ? -1 : change],
        )
        if (!product) {
          await client.query('ROLLBACK')
          return send(404, { error: 'Этот товар пока недоступен для покупки' })
        }

        await client.query('INSERT INTO public.carts (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING', [user.id])
        const { rows: [cart] } = await client.query(
          'SELECT id FROM public.carts WHERE user_id = $1 FOR UPDATE', [user.id],
        )
        const { rows: [line] } = await client.query(
          'SELECT id, quantity FROM public.cart_items WHERE cart_id = $1 AND product_id = $2 AND need_id IS NULL',
          [cart.id, product.id],
        )
        const quantity = removing ? 0 : Math.max(0, (line?.quantity ?? 0) + change)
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
            'INSERT INTO public.cart_items (cart_id, product_id, quantity) VALUES ($1, $2, $3)',
            [cart.id, product.id, quantity],
          )
        }
        await client.query('COMMIT')
        return send(200, { sku: item[1], quantity })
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
