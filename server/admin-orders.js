import { findSessionUser, readJson } from './auth.js'

const transitions = {
  placed: ['assembling', 'cancelled'],
  assembling: ['sent', 'cancelled'],
  sent: ['completed'],
}

class OrderConflict extends Error {}

async function changeOrderStatus(client, order, next) {
  if (order.status === next) return
  if (!transitions[order.status]?.includes(next)) {
    throw new OrderConflict('Этот переход статуса недоступен')
  }
  if (next === 'completed') {
    const pending = await client.query(
      `SELECT 1 FROM public.help_transfers AS t JOIN public.order_items AS i ON i.id = t.order_item_id
       WHERE i.order_id = $1 AND t.status <> 'received' LIMIT 1`, [order.id],
    )
    if (pending.rowCount) throw new OrderConflict('Сначала подтвердите получение всей помощи приютами')
  }

  if (next === 'cancelled') {
    const { rows } = await client.query(
      `SELECT t.need_id, SUM(t.reserved_quantity) AS quantity
       FROM public.help_transfers AS t JOIN public.order_items AS i ON i.id = t.order_item_id
       WHERE i.order_id = $1 GROUP BY t.need_id ORDER BY t.need_id`, [order.id],
    )
    for (const row of rows) {
      const released = await client.query(
        `UPDATE public.shelter_needs SET reserved_quantity = reserved_quantity - $2
         WHERE id = $1 AND reserved_quantity >= $2`, [row.need_id, row.quantity],
      )
      if (!released.rowCount) throw new OrderConflict('Резерв приюта изменился. Проверьте остатки')
    }
  }

  if (next === 'cancelled' || next === 'sent') {
    const { rows } = await client.query(
      `SELECT product_id, SUM(stock_reserved_quantity) AS quantity FROM public.order_items
       WHERE order_id = $1 AND stock_reserved_quantity > 0 GROUP BY product_id ORDER BY product_id`, [order.id],
    )
    for (const row of rows) {
      const updated = await client.query(
        `UPDATE public.inventory SET reserved_quantity = reserved_quantity - $2,
                 quantity = quantity - CASE WHEN $3::boolean THEN $2::integer ELSE 0 END
         WHERE product_id = $1 AND reserved_quantity >= $2`,
        [row.product_id, row.quantity, next === 'sent'],
      )
      if (!updated.rowCount) throw new OrderConflict('Складской резерв изменился. Проверьте остатки')
    }
  }

  if (next !== 'completed') {
    await client.query(
      `UPDATE public.help_transfers AS t SET status = $2,
         released_quantity = CASE WHEN $2 = 'cancelled' THEN t.reserved_quantity ELSE t.released_quantity END,
         sent_at = CASE WHEN $2 = 'sent' THEN now() ELSE t.sent_at END,
         finalized_at = CASE WHEN $2 = 'cancelled' THEN now() ELSE t.finalized_at END
       FROM public.order_items AS i WHERE i.id = t.order_item_id AND i.order_id = $1`,
      [order.id, next],
    )
  }
  await client.query('UPDATE public.orders SET status = $2 WHERE id = $1', [order.id, next])
}

async function receiveHelp(client, order, transferId, data) {
  const { rows: [transfer] } = await client.query(
    `SELECT t.id, t.need_id, t.status, t.reserved_quantity, t.received_quantity
     FROM public.help_transfers AS t JOIN public.order_items AS i ON i.id = t.order_item_id
     WHERE t.id = $1 AND i.order_id = $2 FOR UPDATE OF t`, [transferId, order.id],
  )
  if (!transfer) return false
  const { rowCount: alreadyReceived } = await client.query(
    'SELECT 1 FROM public.help_receipts WHERE transfer_id = $1 AND request_key = $2',
    [transferId, data.requestKey],
  )
  if (alreadyReceived) return true

  if (order.status !== 'sent' || !['sent', 'partially_received'].includes(transfer.status)) {
    throw new OrderConflict('Подтвердить получение можно после отправки помощи')
  }
  const received = transfer.received_quantity + data.quantity
  if (received > transfer.reserved_quantity) throw new OrderConflict('Количество превышает остаток передачи')

  const updated = await client.query(
    `UPDATE public.shelter_needs SET reserved_quantity = reserved_quantity - $2,
                                     received_quantity = received_quantity + $2
     WHERE id = $1 AND reserved_quantity >= $2`, [transfer.need_id, data.quantity],
  )
  if (!updated.rowCount) throw new OrderConflict('Резерв приюта изменился. Проверьте остатки')
  await client.query(
    `INSERT INTO public.help_receipts (transfer_id, quantity, evidence, received_at, request_key)
     VALUES ($1, $2, $3, now(), $4)`, [transferId, data.quantity, data.evidence, data.requestKey],
  )
  const status = received === transfer.reserved_quantity ? 'received' : 'partially_received'
  await client.query(
    `UPDATE public.help_transfers SET received_quantity = $2, status = $3,
             finalized_at = CASE WHEN $3 = 'received' THEN now() ELSE finalized_at END
     WHERE id = $1`, [transferId, received, status],
  )
  return true
}

export function createAdminOrdersHandler(pool) {
  return async function handleAdminOrders(path, request, response, send) {
    response.setHeader('Cache-Control', 'no-store')
    const action = /^\/api\/admin\/orders\/([1-9]\d{0,18})(?:\/transfers\/([1-9]\d{0,18})\/receipts)?$/.exec(path)
    const [, id, transferId] = action ?? []
    const method = id ? (transferId ? 'POST' : 'PATCH') : path === '/api/admin/orders' ? 'GET' : null
    if (!method || [id, transferId].some(value => value && BigInt(value) > 9223372036854775807n)) {
      return send(404, { error: 'Страница не найдена' })
    }
    if (request.method !== method) {
      response.setHeader('Allow', method)
      return send(405, { error: 'Метод не поддерживается' })
    }
    if (method !== 'GET' && request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
      return send(415, { error: 'Ожидается запрос в формате JSON' })
    }

    try {
      const user = await findSessionUser(pool, request)
      if (!user) return send(401, { error: 'Войдите в аккаунт' })
      if (user.role !== 'admin') return send(403, { error: 'Нужны права администратора' })
      if (method === 'GET') {
        const { rows: orders } = await pool.query(
          `SELECT o.id, o.status, o.created_at AS "createdAt",
                  o.contact_name AS "contactName", o.contact_email AS email, o.contact_phone AS phone,
                  o.recipient_phone AS "recipientPhone",
                  jsonb_agg(jsonb_build_object(
                    'id', i.id::text, 'name', i.product_name, 'quantity', i.quantity,
                    'recipient', i.recipient_name, 'address', i.recipient_address,
                    'transferId', t.id::text, 'transferStatus', t.status, 'received', t.received_quantity
                  ) ORDER BY i.id) AS items
           FROM public.orders AS o JOIN public.order_items AS i ON i.order_id = o.id
           LEFT JOIN public.help_transfers AS t ON t.order_item_id = i.id
           GROUP BY o.id ORDER BY o.created_at DESC, o.id DESC`,
        )
        return send(200, { orders })
      }

      const data = await readJson(request)
      const next = data?.status
      const evidence = typeof data?.evidence === 'string' ? data.evidence.trim() : ''
      if (transferId) {
        if (!Number.isInteger(data?.quantity) || data.quantity <= 0 || data.quantity > 2147483647 ||
            !evidence || evidence.length > 1000 ||
            !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(data?.requestKey ?? '')) {
          return send(400, { error: 'Укажите количество и основание подтверждения' })
        }
      } else if (!['assembling', 'sent', 'completed', 'cancelled'].includes(next)) {
        return send(400, { error: 'Укажите допустимый статус заказа' })
      }

      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        const { rows: [order] } = await client.query(
          'SELECT id, status FROM public.orders WHERE id = $1 FOR UPDATE', [id],
        )
        if (!order) {
          await client.query('ROLLBACK')
          return send(404, { error: 'Заказ не найден' })
        }

        if (transferId) {
          const found = await receiveHelp(client, order, transferId, { ...data, evidence })
          if (!found) {
            await client.query('ROLLBACK')
            return send(404, { error: 'Передача помощи не найдена' })
          }
        } else {
          await changeOrderStatus(client, order, next)
        }
        await client.query('COMMIT')
        return send(200, { orderId: id })
      } catch (error) {
        await client.query('ROLLBACK')
        throw error
      } finally {
        client.release()
      }
    } catch (error) {
      if (error instanceof OrderConflict) return send(409, { error: error.message })
      console.error('Admin orders error:', error.code ?? error.name)
      return send(500, { error: 'Не удалось обработать заказ' })
    }
  }
}
