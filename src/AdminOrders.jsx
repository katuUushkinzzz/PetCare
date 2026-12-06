import { useEffect, useRef, useState } from 'react'
import Header from './Header'
import Footer from './Footer'
import { getSession } from './auth'
import useFavorites from './useFavorites'
import './Account.css'

const statuses = {
  placed: 'Оформлен',
  assembling: 'Собирается',
  sent: 'Отправлен',
  completed: 'Выполнен',
  cancelled: 'Отменён',
}
const actions = {
  placed: [['assembling', 'Начать сборку'], ['cancelled', 'Отменить заказ']],
  assembling: [['sent', 'Отметить отправку'], ['cancelled', 'Отменить заказ']],
  sent: [['completed', 'Завершить заказ']],
}
const date = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' })

async function request(path = '', options) {
  const response = await fetch('/api/admin/orders' + path, options)
  const result = await response.json()
  if (!response.ok) throw new Error(result.error ?? 'Не удалось обработать заказ')
  return result
}

function ReceiptForm({ item, orderId, busy, perform }) {
  const requestKey = useRef(null)
  const remaining = item.quantity - item.received

  function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    requestKey.current ??= crypto.randomUUID()
    perform('/' + orderId + '/transfers/' + item.transferId + '/receipts', 'POST', {
      quantity: Number(data.get('quantity')),
      evidence: data.get('evidence'),
      requestKey: requestKey.current,
    })
  }

  return <form className="admin-receipt" onSubmit={submit}>
    <label>Получено, шт.<input name="quantity" type="number" min="1" max={remaining} defaultValue={remaining} required disabled={busy} /></label>
    <label>Основание<input name="evidence" placeholder="Например, номер акта" maxLength={1000} required disabled={busy} /></label>
    <button className="admin-action" disabled={busy}>Подтвердить получение</button>
  </form>
}

export default function AdminOrders() {
  const { favorites } = useFavorites()
  const user = getSession()
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (user?.role !== 'admin') return
    const controller = new AbortController()
    request('', { signal: controller.signal }).then(result => {
      if (!controller.signal.aborted) setOrders(result.orders)
    }).catch(issue => {
      if (!controller.signal.aborted) setError(issue.message)
    })
    return () => controller.abort()
  }, [user])

  async function perform(path, method, data) {
    setBusy(true)
    setError('')
    try {
      await request(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      setOrders((await request()).orders)
    } catch (issue) {
      setError(issue.message)
    } finally {
      setBusy(false)
    }
  }

  return <div className="account-page">
    <div className="catalog-header"><Header account favorites={favorites.length} /></div>
    <main className="account-main admin-orders">
      <nav aria-label="Хлебные крошки"><a href="/account">Личный кабинет</a> / <b>Управление заказами</b></nav>
      <h1>Управление заказами</h1>
      {user?.role !== 'admin' ? <p>Раздел доступен администраторам. <a href="/account">Вернуться в личный кабинет</a></p> : <>
        {error && <p role="alert">{error}</p>}
        {!error && orders === null && <p role="status">Загружаем заказы…</p>}
        {orders?.length === 0 && <p>Заказов пока нет</p>}
        {orders?.map(order => <article className="admin-order" key={order.id}>
          <div className="account-order-heading">
            <h2>Заказ №{order.id}</h2>
            <span>{statuses[order.status] ?? order.status}</span>
          </div>
          <time dateTime={order.createdAt}>{date.format(new Date(order.createdAt))}</time>
          <p>{[order.contactName, order.email, order.phone].join(' · ')}</p>
          <ul>
            {order.items.map(item => <li key={item.id}>
              <strong>{item.name} · {item.quantity} шт.</strong>
              <p>{[item.recipient, item.address, !item.transferId && order.recipientPhone].filter(Boolean).join(' · ')}</p>
              {item.transferId && <p>Получено приютом {item.received} из {item.quantity} шт.</p>}
              {['sent', 'partially_received'].includes(item.transferStatus) &&
                <ReceiptForm key={item.transferId + ':' + item.received} item={item} orderId={order.id} busy={busy} perform={perform} />}
            </li>)}
          </ul>
          <div className="admin-actions">
            {actions[order.status]?.map(([status, label]) => <button
              key={status} className="admin-action" disabled={busy || (status === 'completed' && order.items.some(item => item.transferId && item.transferStatus !== 'received'))}
              onClick={() => {
                if (status !== 'cancelled' || window.confirm('Отменить заказ и освободить резерв?')) {
                  perform('/' + order.id, 'PATCH', { status })
                }
              }}>{label}</button>)}
          </div>
        </article>)}
      </>}
    </main>
    <Footer />
  </div>
}
