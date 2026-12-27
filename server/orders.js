import { findSessionUser, readJson } from './auth.js'
import { maxProductQuantity, quantityLimitMessage } from '../src/cartLimits.js'
import { isValidEmail, normalizePhone } from '../src/contactValidation.js'

const personalPaymentMethods = ['cash', 'online', 'sbp']

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

async function repeatOrder(pool, userId, orderId, send) {
  if (typeof orderId !== 'string' || !/^[1-9]\d{0,18}$/.test(orderId) ||
      BigInt(orderId) > 9223372036854775807n) {
    return send(400, { error: 'Некорректный номер заказа' })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rowCount } = await client.query(
      'SELECT id FROM public.orders WHERE id = $1 AND user_id = $2', [orderId, userId],
    )
    if (!rowCount) {
      await client.query('ROLLBACK')
      return send(404, { error: 'Заказ не найден' })
    }

    await client.query('INSERT INTO public.carts (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING', [userId])
    const { rows: [cart] } = await client.query(
      'SELECT id FROM public.carts WHERE user_id = $1 FOR UPDATE', [userId],
    )
    const { rows: [result] } = await client.query(
      `WITH requested AS (
         SELECT product_id, SUM(quantity) AS quantity
         FROM public.order_items WHERE order_id = $1 AND need_id IS NULL GROUP BY product_id
       ), available AS (
         SELECT p.id, GREATEST(0, LEAST(r.quantity,
           $3::integer - COALESCE(c.quantity, 0),
           COALESCE(s.quantity - s.reserved_quantity, 2147483647) - COALESCE(c.quantity, 0)
         ))::integer AS quantity
         FROM requested AS r
         JOIN public.products AS p ON p.id = r.product_id AND p.is_active
         LEFT JOIN public.inventory AS s ON s.product_id = p.id
         LEFT JOIN public.cart_items AS c ON c.cart_id = $2 AND c.product_id = p.id AND c.need_id IS NULL
       ), added AS (
         INSERT INTO public.cart_items AS c (cart_id, product_id, quantity)
         SELECT $2, id, quantity FROM available WHERE quantity > 0
         ON CONFLICT (cart_id, product_id) WHERE need_id IS NULL
         DO UPDATE SET quantity = c.quantity + EXCLUDED.quantity
         RETURNING product_id
       )
       SELECT COALESCE(SUM(a.quantity), 0)::text AS added,
              (SELECT COALESCE(SUM(quantity), 0) FROM requested)::text AS requested
       FROM added JOIN available AS a ON a.id = added.product_id`, [orderId, cart.id, maxProductQuantity],
    )
    await client.query('COMMIT')
    return send(200, result)
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export function createOrdersHandler(pool) {
  return async function handleOrders(request, response, send, helpOnly) {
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
          `SELECT o.id, o.customer_order_number AS "orderNumber", o.status, o.created_at AS "createdAt",
                  (o.delivery_cost + COALESCE(SUM(i.line_total), 0))::double precision AS total,
                  COALESCE(jsonb_agg(jsonb_build_object(
                    'sku', i.product_sku, 'name', i.product_name, 'quantity', i.quantity,
                    'unitPrice', i.unit_price, 'shelter', CASE WHEN i.need_id IS NOT NULL THEN i.recipient_name END,
                    'transferStatus', t.status, 'received', t.received_quantity
                  ) ORDER BY i.id) FILTER (WHERE i.id IS NOT NULL), '[]'::jsonb) AS items
           FROM public.orders AS o
           JOIN public.order_items AS i ON i.order_id = o.id
           LEFT JOIN public.help_transfers AS t ON t.order_item_id = i.id
           WHERE o.user_id = $1 AND (NOT $2::boolean OR i.need_id IS NOT NULL)
           GROUP BY o.id ORDER BY o.created_at DESC, o.id DESC`, [user.id, helpOnly],
        )
        return send(200, { orders: rows })
      }

      const data = await readJson(request)
      if (data?.repeatOrderId !== undefined) return await repeatOrder(pool, user.id, data.repeatOrderId, send)
      const requestKey = text(data?.requestKey)
      const contactName = [text(data?.firstName), text(data?.lastName)].filter(Boolean).join(' ')
      const email = text(data?.email).toLowerCase()
      const contactPhone = normalizePhone(text(data?.phone))
      const recipientName = data?.otherRecipient === true ? text(data.recipientName) : contactName
      const recipientPhone = data?.otherRecipient === true ? normalizePhone(text(data.recipientPhone)) : contactPhone
      const city = text(data?.city)
      const street = text(data?.street)
      const apartment = text(data?.apartment)
      const address = [city, street, apartment && 'кв. ' + apartment].filter(Boolean).join(', ')

      if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(requestKey) ||
          !Number.isSafeInteger(data?.totalKopecks) || data.totalKopecks < 0 ||
          !text(data?.firstName) || contactName.length > 200 ||
          !recipientName || recipientName.length > 200 || address.length > 500) {
        return send(400, { error: 'Проверьте контактные данные и адрес доставки' })
      }
      if (!isValidEmail(email)) return send(400, { error: 'Проверьте адрес электронной почты' })
      if (!contactPhone) return send(400, { error: 'Проверьте контактный номер телефона' })
      if (!recipientPhone) return send(400, { error: 'Проверьте номер телефона получателя' })
      if (!personalPaymentMethods.includes(data.payment) && data.payment !== 'reserve') {
        return send(400, { error: 'Выберите способ оплаты' })
      }

      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        // Use the same lock as cart mutations, so checkout and edits cannot overlap.
        const { rows: [cart] } = await client.query(
          'SELECT id FROM public.carts WHERE user_id = $1 FOR UPDATE', [user.id],
        )
        const { rows: [previous] } = await client.query(
          'SELECT id, customer_order_number AS "orderNumber" FROM public.orders WHERE user_id = $1 AND request_key = $2',
          [user.id, requestKey],
        )
        if (previous) {
          await client.query('COMMIT')
          return send(200, { orderId: previous.id, orderNumber: previous.orderNumber })
        }

        const { rows: lines } = await client.query(
          `SELECT i.quantity, i.need_id AS "needId", p.id, p.is_active, p.name,
                  (p.price * 100)::double precision AS "priceKopecks"
           FROM public.cart_items AS i JOIN public.products AS p ON p.id = i.product_id
           WHERE i.cart_id = $1 ORDER BY p.id, i.id
           FOR SHARE OF p`, [cart?.id ?? null],
        )
        if (!lines.length || lines.some(line => !line.is_active)) {
          await client.query('ROLLBACK')
          return send(409, { error: 'Корзина пуста или в ней есть недоступный товар' })
        }
        if (lines.some(line => line.needId === null && line.quantity > maxProductQuantity)) {
          await client.query('ROLLBACK')
          return send(409, { error: quantityLimitMessage })
        }
        const hasPersonal = lines.some(line => line.needId === null)
        if (hasPersonal && (!city || !street || !personalPaymentMethods.includes(data.payment))) {
          await client.query('ROLLBACK')
          return send(400, { error: 'Для личных покупок укажите адрес и выберите способ оплаты' })
        }
        if (!hasPersonal && data.payment !== 'reserve') {
          await client.query('ROLLBACK')
          return send(400, { error: 'Для заказа помощи выберите резерв без онлайн-оплаты' })
        }
        const total = lines.reduce((sum, line) => sum + line.quantity * line.priceKopecks, 0)
        if (total !== data.totalKopecks) {
          await client.query('ROLLBACK')
          return send(409, { error: 'Сумма корзины изменилась. Обновите страницу и проверьте её перед оформлением' })
        }

        const helpLines = lines.filter(line => line.needId !== null)
        const { rows: lockedNeeds } = await client.query(
          `SELECT id, target_quantity - received_quantity - reserved_quantity AS available
           FROM public.shelter_needs WHERE id = ANY($1::bigint[]) ORDER BY id FOR UPDATE`,
          [helpLines.map(line => line.needId)],
        )
        const quantitiesByNeed = new Map(lockedNeeds.map(need => [need.id, need.available]))
        for (const line of helpLines) {
          if ((quantitiesByNeed.get(line.needId) ?? 0) < line.quantity) {
            await client.query('ROLLBACK')
            return send(409, { error: `Потребность в товаре «${line.name}» изменилась. Проверьте количество в корзине` })
          }
          await client.query(
            'UPDATE public.shelter_needs SET reserved_quantity = reserved_quantity + $2 WHERE id = $1',
            [line.needId, line.quantity],
          )
        }

        const quantitiesByProduct = new Map()
        for (const line of lines) {
          const previousQuantity = quantitiesByProduct.get(line.id)?.quantity ?? 0
          quantitiesByProduct.set(line.id, { name: line.name, quantity: previousQuantity + line.quantity })
        }
        const reservedProductIds = []
        for (const [productId, line] of quantitiesByProduct) {
          const { rows: [stock] } = await client.query(
            'SELECT quantity, reserved_quantity FROM public.inventory WHERE product_id = $1 FOR UPDATE', [productId],
          )
          if (!stock) continue
          if (stock.quantity - stock.reserved_quantity < line.quantity) {
            await client.query('ROLLBACK')
            return send(409, { error: `Недостаточно товара «${line.name}» для оформления заказа` })
          }
          await client.query(
            'UPDATE public.inventory SET reserved_quantity = reserved_quantity + $2 WHERE product_id = $1',
            [productId, line.quantity],
          )
          reservedProductIds.push(productId)
        }

        const { rows: [order] } = await client.query(
          `INSERT INTO public.orders (user_id, request_key, contact_name, contact_email, contact_phone,
                                      recipient_phone, payment_method, customer_order_number)
           VALUES ($1, $2, $3, $4, $5, $6, $7, (
             SELECT COALESCE(MAX(customer_order_number), 0) + 1
             FROM public.orders WHERE user_id = $1
           ))
           RETURNING id, customer_order_number AS "orderNumber"`,
          [user.id, requestKey, contactName, email, contactPhone, hasPersonal ? recipientPhone : null, data.payment],
        )
        await client.query(
          `WITH placed_items AS (
             INSERT INTO public.order_items (order_id, product_id, need_id, quantity, unit_price,
                                             product_name, product_sku, recipient_name, recipient_address, stock_reserved_quantity)
             SELECT $1, p.id, i.need_id, i.quantity, p.price, p.name, p.sku,
                    COALESCE(s.name, $2), COALESCE(s.address, $3),
                    CASE WHEN p.id = ANY($5::bigint[]) THEN i.quantity ELSE 0 END
             FROM public.cart_items AS i
             JOIN public.products AS p ON p.id = i.product_id
             LEFT JOIN public.shelter_needs AS n ON n.id = i.need_id
             LEFT JOIN public.shelters AS s ON s.id = n.shelter_id
             WHERE i.cart_id = $4 RETURNING id, need_id, quantity
           )
           INSERT INTO public.help_transfers (order_item_id, need_id, reserved_quantity)
           SELECT id, need_id, quantity FROM placed_items WHERE need_id IS NOT NULL`,
          [order.id, recipientName, address, cart.id, reservedProductIds],
        )
        await client.query('DELETE FROM public.cart_items WHERE cart_id = $1', [cart.id])
        await client.query('COMMIT')
        return send(201, { orderId: order.id, orderNumber: order.orderNumber })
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
