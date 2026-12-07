import { useEffect, useState } from 'react'

const statuses = {
  placed: 'Оформлен',
  assembling: 'Собирается',
  sent: 'Отправлен',
  completed: 'Выполнен',
  cancelled: 'Отменён',
}
const date = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium' })
const money = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' })
const transferStatuses = {
  placed: 'Зарезервировано',
  assembling: 'Собирается',
  sent: 'Отправлено',
  partially_received: 'Частично получено',
  received: 'Получено приютом',
  cancelled: 'Отменено',
}

export default function AccountOrders({ helpOnly = false }) {
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch('/api/orders' + (helpOnly ? '?scope=help' : ''), { signal: controller.signal })
        const result = await response.json()
        if (!response.ok || !Array.isArray(result.orders)) throw new Error(result.error)
        if (!controller.signal.aborted) setOrders(result.orders)
      } catch {
        if (!controller.signal.aborted) setError('Не удалось загрузить заказы. Попробуйте обновить страницу')
      }
    }
    load()
    return () => controller.abort()
  }, [helpOnly])

  return <section className="account-content">
    <h2>{helpOnly ? 'Помощь приютам' : 'Мои заказы'}</h2>
    {error ? <p role="alert">{error}</p>
      : orders == null ? <p role="status">Загружаем заказы…</p>
        : orders.length === 0 ? <p className="account-hint">{helpOnly ? 'У вас пока нет оформленной помощи' : 'У вас пока нет заказов'}</p>
          : <ul className="account-orders">
            {orders.map(order => <li key={order.id}>
              <div className="account-order-heading">
                <h3>Заказ №{order.orderNumber}</h3>
                {!helpOnly && <span>{statuses[order.status] ?? order.status}</span>}
              </div>
              <time dateTime={order.createdAt}>{date.format(new Date(order.createdAt))}</time>
              <ul>
                {order.items.map((item, index) => <li key={item.sku + ':' + index}>
                  {item.shelter
                    ? <div>{item.name}<br /><small>{item.shelter}{item.transferStatus && ' · ' + (transferStatuses[item.transferStatus] ?? item.transferStatus)}{item.received > 0 && ` · Получено ${item.received} из ${item.quantity} шт.`}</small></div>
                    : <a href={'/product?id=' + encodeURIComponent(item.sku)}>{item.name}</a>}
                  <span>{item.quantity} × {money.format(item.unitPrice)}</span>
                </li>)}
              </ul>
              <strong>Итого {money.format(order.total)}</strong>
            </li>)}
          </ul>}
  </section>
}
