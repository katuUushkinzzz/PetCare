import { useState } from 'react'
import Header from './Header'
import Footer from './Footer'
import useFavorites from './useFavorites'
import { useCart } from './cart'
import { available, updateHelp } from './shelterNeeds'
import useShelters from './useShelters'
import './ShelterHelp.css'

function NeedCard({ need, reserved, shelterName }) {
  const [count, setCount] = useState(1)
  const availableUnits = need.available ?? available
  const remaining = Math.max(0, availableUnits - reserved)
  const selected = Math.min(count, remaining)
  const received = need.received ?? 8
  const goal = need.goal ?? 20
  const confirmedReserve = need.reserved ?? 4
  const progress = Math.min(goal, received + confirmedReserve)
  const percent = Math.round(progress / goal * 100)
  return <article className="need-card">
    <div className="need-image">
      <img src={need.image} alt={need.name} loading="lazy" />
    </div>
    <div className="need-details">
      <strong>{need.name}</strong>
      <p className="need-price">{need.price} ₽ / шт.</p>
      <div className="need-progress"><span>Собрано {progress} из {goal} уп.</span><span title="С учётом резерва по оформленной помощи">{percent}%</span></div>
      <div className="need-progress-track" role="progressbar" aria-label="Прогресс потребности приюта"
        aria-valuenow={progress} aria-valuemax={goal}>
        <div className="need-progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <small>Получено {received} уп. · Зарезервировано {confirmedReserve} уп.<br />Доступно {availableUnits} уп.</small>
      {(shelterName || need.demo) && (
        <small className="need-shelter">{[shelterName, need.demo && 'Пример потребности'].filter(Boolean).join(' · ')}</small>
      )}
      <div className="need-actions">
        <div className="need-quantity">
          <button aria-label="Уменьшить количество" disabled={selected <= 1} onClick={() => setCount(selected - 1)}>−</button>
          <span>{selected}</span>
          <button aria-label="Увеличить количество" disabled={selected >= remaining} onClick={() => setCount(selected + 1)}>+</button>
        </div>
        <button className="need-add" disabled={!remaining} onClick={() => {updateHelp(need, reserved, selected); setCount(1)}}>Добавить в помощь</button>
      </div>
    </div>
  </article>
}

export default function ShelterHelp() {
  const { favorites } = useFavorites()
  const cart = useCart()
  const { shelters, needs, loading } = useShelters()
  const detail = location.pathname.replace(/\/$/, '') === '/shelter'
  const shelterId = new URLSearchParams(location.search).get('id')
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(false)
  const searchWords = query.toLocaleLowerCase('ru').match(/[\p{L}\p{N}]+/gu) ?? []
  const matches = shelters.filter(shelter => {
    if (detail) return String(shelter.id) === shelterId
    const text = `${shelter.name} ${shelter.address}`.toLocaleLowerCase('ru')
    return searchWords.every(word => text.includes(word))
  })
  const matchingNeeds = needs.filter(need => matches.some(shelter => shelter.id === need.shelter))
  const visibleShelters = expanded || searchWords.length ? matches : matches.slice(0, 2)
  return <div className="catalog-page">
    <div className="catalog-header"><Header shelterHelp favorites={favorites.length} /></div>
    <main className="shelter-help">
      <nav aria-label="Хлебные крошки"><a href="/">Главная</a> / {detail
        ? <><a href="/shelter-help">Помощь приютам</a> / <strong>{matches[0]?.name ?? 'Приют'}</strong></>
        : <strong>Помощь приютам</strong>}</nav>
      <h1>{detail ? matches[0]?.name ?? 'Приют' : 'Помощь приютам'}</h1>
      {!detail && <div className="shelter-select">
        <label htmlFor="shelter-search">Приюты</label>
        <div className="shelter-search">
          <input id="shelter-search" type="search" placeholder="Найти" value={query} onChange={event => setQuery(event.target.value)} />
          {query && <button type="button" aria-label="Очистить поиск приюта" onClick={() => setQuery('')}>×</button>}
        </div>
        {!searchWords.length && shelters.length > 2 && (
          <button type="button" className="shelter-toggle" aria-expanded={expanded} aria-controls="shelter-list"
            aria-label={expanded ? 'Свернуть список приютов' : 'Показать ещё приюты'}
            title={expanded ? 'Свернуть список приютов' : 'Показать ещё приюты'}
            onClick={() => setExpanded(current => !current)}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        )}
      </div>}
      {detail ? matches[0] ? <section className="shelter-profile">
        <img src={matches[0].photo} alt={matches[0].name} />
        <div><h2>О приюте</h2><p>{matches[0].description}</p><p>{matches[0].address}</p>
          <a href="#needs">Посмотреть потребности ↓</a>
        </div>
      </section> : <p role="status">{loading ? 'Загружаем приют…' : 'Приют не найден'} <a href="/shelter-help">К списку приютов</a></p> :
      <div className="shelter-overview">
        <div className="shelter-list" id="shelter-list">{!matches.length && <p role="status">Приюты не найдены</p>}{visibleShelters.map(s => <a href={'/shelter?id=' + encodeURIComponent(s.id)} className="shelter-row" key={s.id}>
          <div>
            <h2>{s.name}</h2>
            <p className="shelter-address">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M16.5 8c0 4.3-6.5 10.5-6.5 10.5S3.5 12.3 3.5 8a6.5 6.5 0 1 1 13 0Z" />
                <circle cx="10" cy="8" r="2.2" />
              </svg>
              <span>{s.address}</span>
            </p>
            <p>{s.description}</p>
          </div>
          <img src={s.photo} alt="" />
        </a>)}</div>
        <aside className="shelter-guide" aria-labelledby="help-guide-title">
          <h2 id="help-guide-title">Как помочь</h2>
          <ol className="shelter-steps">
            <li>Выберите приют</li>
            <li>Добавьте нужные товары</li>
            <li><a href="/cart#shelter-needs">Проверьте помощь в корзине</a></li>
          </ol>
        </aside>
      </div>}
      {(!detail || matches.length > 0) && <section className="shelter-needs" id="needs"><h2>Актуальные потребности</h2>
        {matchingNeeds.length ? (
          <div className="need-grid">{matchingNeeds.map(need => (
            <NeedCard key={need.id} need={need} reserved={cart[need.id] || 0}
              shelterName={shelters.find(shelter => shelter.id === need.shelter)?.name} />
          ))}</div>
        ) : <p>Нет потребностей по этому запросу.</p>}
      </section>}
      <div className="shelter-bottom"><span>ⓘ　Товары для приюта появятся в разделе «Помощь приютам» в корзине</span><a href="/cart#shelter-needs">Перейти в корзину →</a></div>
    </main><Footer />
  </div>
}
