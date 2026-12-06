import { findSessionUser, readJson } from './auth.js'

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

export function createOrdersHandler(pool) {
  return async function handleOrders(request, response, send) {
    response.setHeader('Cache-Control', 'no-store')
    if (request.method !== 'GET' && request.method !== 'POST') {
      response.setHeader('Allow', 'GET, POST')
      return send(405, { error: 'Метод не поддерживается' })
    }
    if (request.method === 'POST' && request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
      return send(415, { error: 'Ожидается запрос в формате JSON' })
    }

    try {
      const user = await findSessionUser(pool, request)
      if (!user) return send(401, { error: 'Войдите в аккаунт, чтобы оформить или посмотреть заказы' })

      if (request.method === 'GET') {
        const { rows } = await pool.query(
          `SELECT o.id, o.status, o.created_at AS "createdAt",
                  (o.delivery_cost + COALESCE(SUM(i.line_total), 0))::double precision AS total,
                  COALESCE(jsonb_agg(jsonb_build_object(
                    'sku', i.product_sku, 'name', i.product_name, 'quantity', i.quantity,
                    'unitPrice', i.unit_price
                  ) ORDER BY i.id) FILTER (WHERE i.id IS NOT NULL), '[]'::jsonb) AS items
           FROM public.orders AS o
           LEFT JOIN public.order_items AS i ON i.order_id = o.id
           WHERE o.user_id = $1 GROUP BY o.id ORDER BY o.created_at DESC, o.id DESC`, [user.id],
        )
        return send(200, { orders: rows })
      }

      const data = await readJson(request)
      const requestKey = text(data?.requestKey)
      const contactName = [text(data?.firstName), text(data?.lastName)].filter(Boolean).join(' ')
      const email = text(data?.email).toLowerCase()
      const contactPhone = text(data?.phone)
      const recipientName = data?.otherRecipient === true ? text(data.recipientName) : contactName
      const recipientPhone = data?.otherRecipient === true ? text(data.recipientPhone) : contactPhone
      const city = text(data?.city)
      const street = text(data?.street)
      const apartment = text(data?.apartment)
      const address = [city, street, apartment && 'кв. ' + apartment].filter(Boolean).join(', ')

      if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(requestKey) ||
          !Number.isSafeInteger(data?.totalKopecks) || data.totalKopecks < 0 ||
          !text(data?.firstName) || contactName.length > 200 ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
          !contactPhone || contactPhone.length > 40 || !recipientName || recipientName.length > 200 ||
          !recipientPhone || recipientPhone.length > 40 || !city || !street || address.length > 500) {
        return send(400, { error: 'Проверьте контактные данные и адрес доставки' })
      }
      if (data.payment !== 'cash') return send(400, { error: 'Пока доступна оплата наличными при получении' })

      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        // Use the same lock as cart mutations, so checkout and edits cannot overlap.
        const { rows: [cart] } = await client.query(
          'SELECT id FROM public.carts WHERE user_id = $1 FOR UPDATE', [user.id],
        )
        const { rows: [previous] } = await client.query(
          'SELECT id FROM public.orders WHERE user_id = $1 AND request_key = $2', [user.id, requestKey],
        )
        if (previous) {
          await client.query('COMMIT')
          return send(200, { orderId: previous.id })
        }

        const { rows: lines } = await client.query(
          `SELECT i.quantity, p.id, p.is_active, p.name,
                  (p.price * 100)::double precision AS "priceKopecks"
           FROM public.cart_items AS i JOIN public.products AS p ON p.id = i.product_id
           WHERE i.cart_id = $1 AND i.need_id IS NULL ORDER BY p.id
           FOR SHARE OF p`, [cart?.id ?? null],
        )
        if (!lines.length || lines.some(line => !line.is_active)) {
          await client.query('ROLLBACK')
          return send(409, { error: 'Корзина пуста или в ней есть недоступный товар' })
        }
        const total = lines.reduce((sum, line) => sum + line.quantity * line.priceKopecks, 0)
        if (total !== data.totalKopecks) {
          await client.query('ROLLBACK')
          return send(409, { error: 'Сумма корзины изменилась. Обновите страницу и проверьте её перед оформлением' })
        }

        // Rows with inventory configured are reserved together with order creation.
        for (const line of lines) {
          const { rows: [stock] } = await client.query(
            'SELECT quantity, reserved_quantity FROM public.inventory WHERE product_id = $1 FOR UPDATE', [line.id],
          )
          if (!stock) continue
          if (stock.quantity - stock.reserved_quantity < line.quantity) {
            await client.query('ROLLBACK')
            return send(409, { error: `Недостаточно товара «${line.name}» для оформления заказа` })
          }
          await client.query(
            'UPDATE public.inventory SET reserved_quantity = reserved_quantity + $2 WHERE product_id = $1',
            [line.id, line.quantity],
          )
        }

        const { rows: [order] } = await client.query(
          `INSERT INTO public.orders (user_id, request_key, contact_name, contact_email, contact_phone, recipient_phone)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
          [user.id, requestKey, contactName, email, contactPhone, recipientPhone],
        )
        await client.query(
          `INSERT INTO public.order_items (order_id, product_id, quantity, unit_price,
                                           product_name, product_sku, recipient_name, recipient_address)
           SELECT $1, p.id, i.quantity, p.price, p.name, p.sku, $2, $3
           FROM public.cart_items AS i JOIN public.products AS p ON p.id = i.product_id
           WHERE i.cart_id = $4 AND i.need_id IS NULL`,
          [order.id, recipientName, address, cart.id],
        )
        await client.query('DELETE FROM public.cart_items WHERE cart_id = $1 AND need_id IS NULL', [cart.id])
        await client.query('COMMIT')
        return send(201, { orderId: order.id })
      } catch (error) {
        await client.query('ROLLBACK')
        throw error
      } finally {
        client.release()
      }
    } catch (error) {
      if (error.code === '23505' && error.constraint === 'orders_request_key_key') {
        return send(409, { error: 'Этот номер запроса уже использован' })
      }
      console.error('Orders error:', error.code ?? error.name)
      return send(500, { error: 'Не удалось сохранить или загрузить заказ' })
    }
  }
}
