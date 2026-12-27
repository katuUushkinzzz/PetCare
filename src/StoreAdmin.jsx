import { useEffect, useState } from 'react'
import Header from './Header'
import Footer from './Footer'
import useFavorites from './useFavorites'
import { getSession } from './auth'
import { notify } from './notify'
import { productArticle } from './productArticle'

const catalogPets = ['Кошки', 'Собаки', 'Кролики', 'Крысы', 'Морские свинки', 'Птицы', 'Рептилии', 'Рыбки', 'Хомяки', 'Шиншиллы']
const petAliases = { Кошка: 'Кошки', Собака: 'Собаки' }

async function request(path, options) {
  const response = await fetch(path, options)
  const data = await response.json()
  if (!response.ok) throw new Error(data.error)
  return data
}

function FeaturedShelterEditor({ shelters }) {
  const [saved, setSaved] = useState(String(shelters.find(item => item.featured)?.id ?? ''))
  const [selected, setSelected] = useState(saved)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await request('/api/admin/featured-shelter', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shelterId: selected || null }),
      })
      setSaved(selected)
      notify('Приют для корзины обновлён')
    } catch (issue) {
      setError(issue.message)
    } finally {
      setBusy(false)
    }
  }

  return <form className="store-editor featured-shelter-editor" onSubmit={save}>
    <label>Актуальный приют в корзине
      <select value={selected} disabled={busy} onChange={event => setSelected(event.target.value)}>
        <option value="">Автоматически по доступным потребностям</option>
        {shelters.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </label>
    <button disabled={busy || selected === saved}>{busy ? 'Сохраняем…' : 'Сохранить приют'}</button>
    {error && <p role="alert">{error}</p>}
  </form>
}

function NeedEditor({ shelters, products }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function save(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    setError('')
    setBusy(true)
    try {
      await request('/api/admin/shelter-needs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, quantity: Number(values.quantity) }),
      })
      form.reset()
      notify('Потребность добавлена')
    } catch (issue) {
      setError(issue.message)
    } finally {
      setBusy(false)
    }
  }

  return <form onSubmit={save}>
    <h2>Актуальные потребности</h2>
    <fieldset disabled={busy}>
      <label>Приют<select name="shelterId" required>
        <option value="">Выберите приют</option>
        {shelters.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      <label>Количество упаковок<input name="quantity" type="number" min="1" max="2147483647" required /></label>
      <label style={{ gridColumn: '1 / -1' }}>Товар для приюта<select name="sku" required>
        <option value="">Выберите товар</option>
        {products.map(item => <option key={item.sku} value={item.sku}>{item.name} · {item.article}</option>)}
      </select></label>
      <button type="submit">{busy ? 'Добавляем…' : 'Добавить потребность'}</button>
      <a href="/shelter-help#needs">К списку помощи →</a>
    </fieldset>
    {error && <p role="alert">{error}</p>}
  </form>
}

function ProductEditor({ data }) {
  const [products, setProducts] = useState(data.products)
  const [selected, setSelected] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const product = products.find(item => item.sku === selected)
  const petOptions = catalogPets.filter(name => data.pets.includes(name))
  const selectedPets = product?.petTypes.map(name => petAliases[name] ?? name) ?? []

  async function save(event) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const values = { ...Object.fromEntries(form), pets: form.getAll('pets'), sku: selected }
    setBusy(true)
    setError('')
    try {
      const saved = await request('/api/admin/products', {
        method: product ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const updated = { ...product, ...values, ...saved, petTypes: values.pets,
        article: productArticle(saved.sku, saved.id), priceKopecks: Math.round(Number(values.price) * 100) }
      setProducts([updated, ...products.filter(item => item.sku !== saved.sku)])
      setSelected(saved.sku)
      notify(product ? 'Товар обновлён' : 'Товар добавлен')
    } catch (issue) {
      setError(issue.message)
    } finally {
      setBusy(false)
    }
  }

  return <div className="store-editor">
    <NeedEditor shelters={data.shelters} products={products} />
    <h2>Каталог товаров</h2>
    <label>Товар
      <select value={selected} disabled={busy} onChange={event => {
        setSelected(event.target.value)
        setError('')
      }}>
        <option value="">+ Добавить товар</option>
        {products.map(item => <option key={item.sku} value={item.sku}>{item.name} · {item.article ?? item.sku}</option>)}
      </select>
    </label>
    <form key={selected} onSubmit={save}>
      <fieldset disabled={busy}>
        <label>Название<input required maxLength={200} name="name" defaultValue={product?.name} /></label>
        <label>Цена, ₽<input required type="number" step="0.01" min="0.01" name="price"
          defaultValue={product ? product.priceKopecks / 100 : ''} /></label>
        <label>Категория<select name="category" required defaultValue={product?.category ?? ''}>
          <option value="">Выберите категорию</option>
          {data.categories.map(name => <option key={name}>{name}</option>)}
        </select></label>
        <label>Бренд<input name="brand" defaultValue={product?.brand ?? ''} /></label>
        <div className="store-pets" role="group" aria-labelledby="store-pets-title">
          <span id="store-pets-title">Вид питомца</span>
          <div className="store-pet-options">
            {petOptions.map(name => <label key={name}><input type="checkbox" name="pets" value={name}
              defaultChecked={selectedPets.includes(name)} /> {name}</label>)}
          </div>
        </div>
        <label>Ссылка на фотографию<input name="imageUrl" placeholder="https://" defaultValue={product?.imageUrl ?? ''} /></label>
        <label>Описание<textarea rows="4" name="description" defaultValue={product?.description} /></label>
        <button type="submit">{busy ? 'Сохраняем…' : product ? 'Сохранить изменения' : 'Добавить товар'}</button>
        {product && <a href={'/product?id=' + encodeURIComponent(selected)}>Открыть карточку →</a>}
      </fieldset>
      {error && <p role="alert">{error}</p>}
    </form>
  </div>
}

export default function StoreAdmin() {
  const stats = location.pathname.startsWith('/admin/statistics')
  const admin = getSession()?.role === 'admin'
  const { favorites } = useFavorites()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    if (!admin) return
    const controller = new AbortController()
    const options = { signal: controller.signal }
    Promise.all([request('/api/admin/products', options), stats ? [] : request('/api/products', options),
      stats ? {} : request('/api/shelters', options)])
      .then(([info, products, { shelters }]) => setData({ ...info, products, shelters }))
      .catch(() => {
        if (!controller.signal.aborted) setError('Не удалось загрузить данные. Обновите страницу.')
      })
    return () => controller.abort()
  }, [admin, stats])
  const metrics = stats && data ? [
    ['Покупатели', data.customers], ['Всего заказов', data.orders], ['Выполнено заказов', data.completed],
    ['Личные покупки в выполненных заказах', Number(data.sales).toLocaleString('ru-RU') + ' ₽'],
    ['Получено приютами', data.received + ' уп.'],
  ] : []
  return <div className="account-page">
    <div className="catalog-header"><Header account favorites={favorites.length} /></div>
    <main className="info-page">
      <nav aria-label="Хлебные крошки">
        <a href="/account">Личный кабинет</a> / <b aria-current="page">{stats ? 'Статистика' : 'Управление товарами'}</b>
      </nav>
      <h1>{stats ? 'Статистика за всё время' : 'Управление товарами'}</h1>
      {!admin ? <p>Нужны права администратора</p> : error ? <p role="alert">{error}</p> :
        !data ? <p role="status">Загружаем данные…</p> : stats ?
          <dl className="store-metrics">{metrics.map(([label, value]) =>
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : <>
              <FeaturedShelterEditor shelters={data.shelters} />
              <ProductEditor data={data} />
            </>}
    </main>
    <Footer />
  </div>
}
