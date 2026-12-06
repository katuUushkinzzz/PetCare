import { useState } from 'react'
import { shelters, needs, available, updateHelp } from './shelterNeeds'
import Header from './Header'
import Footer from './Footer'
import useFavorites from './useFavorites'
import useApiProducts from './useApiProducts'
import { useCart, changeQuantity } from './cart'
import { productById, parseProductId } from './productById'
import heartOutline from './assets/imgHeart.svg'
import './Cart.css'

const formatPrice = amount => amount.toLocaleString('ru-RU') + ' ₽'

export default function Cart() {
  const cart = useCart()
  const apiProducts = useApiProducts()
  const { favorites, toggleFavorite } = useFavorites()
  const selectedNeeds = needs.filter(need => cart[need.id] > 0)
  const help = selectedNeeds.reduce((sum, need) => sum + cart[need.id], 0)
  const helpTotal = selectedNeeds.reduce((sum, need) => sum + cart[need.id] * need.price, 0)
  const [otherRecipient, setOtherRecipient] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const lines = Object.entries(cart).flatMap(([id, quantity]) => {
    const productId = parseProductId(id)
    const product = apiProducts?.get(productId) ?? productById.get(productId)
    return product ? [{ id, quantity, product, price: product.amount ?? Number(product.price || 0) }] : []
  })
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0)
  const missingPrice = lines.some(line => !line.price)

  return <div className="catalog-page">
    <div className="catalog-header"><Header favorites={favorites.length} /></div>
    <main className="cart-main">
      <div className="cart-nav">
        <nav aria-label="Хлебные крошки"><a href="/">Главная</a> / <strong>Корзина</strong></nav>
      </div>
      <div className="cart-heading">
        <h1>Корзина</h1>
        <span>{itemCount} {({ one: 'товар', few: 'товара', many: 'товаров' })[new Intl.PluralRules('ru').select(itemCount)]}</span>
      </div>
      <div className="cart-layout">
        <section>
        <h2>Покупки</h2>
        {!lines.length && <p className="cart-empty">В корзине пока нет товаров. <a href="/catalog">В каталог ›</a></p>}
        <ul className="cart-items">{lines.map(({id, product, price, quantity}) =>
          <li key={id} className="cart-item">
            <div className="cart-image" aria-hidden="true" />
            <div className="cart-product"><strong><a href={'/product?id=' + encodeURIComponent(id)}>{product.name}</a></strong>
              <small>Артикул: {id}</small>
              <span>{price ? formatPrice(price) + ' / шт.' : 'Цена не указана'}</span>
            </div>
            <div className="cart-quantity" role="group" aria-label={`Количество: ${product.name}`}>
              <button type="button" aria-label="Уменьшить количество" disabled={quantity === 1} onClick={() => changeQuantity(id, -1)}>−</button>
              <span aria-live="polite">{quantity}</span>
              <button type="button" aria-label="Увеличить количество" onClick={() => changeQuantity(id, 1)}>+</button>
            </div>
            <strong className="cart-price">{price ? formatPrice(price * quantity) : 'Цена не указана'}</strong>
            <div className="cart-item-actions">
              <button type="button" aria-pressed={favorites.includes(parseProductId(id))}
                onClick={() => toggleFavorite(parseProductId(id))}>
                <svg className="cart-favorite-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                  <path d="M12 21C10.5 19.5 3 13.6 3 8.7a4.7 4.7 0 0 1 9-2 4.7 4.7 0 0 1 9 2c0 4.9-7.5 10.8-9 12.3Z" />
                </svg>
                В избранное
              </button>
              <button type="button" onClick={() => changeQuantity(id, -quantity)}>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7" /></svg>
                Удалить
              </button>
            </div>
          </li>)}</ul>
        <section className="cart-help" id="shelter-needs">
          <h2>Помощь приютам <img src={heartOutline} alt="" width="27" height="27" /></h2>
          <p>Добавьте товары, которые сейчас нужны животным из приютов.</p>
          {(selectedNeeds.length ? selectedNeeds : [needs[0]]).map(need => <div className="cart-shelter" key={need.id}>
            <h3>{shelters.find(shelter => shelter.id === need.shelter)?.name}</h3>
            <div className="cart-need">
              <div className="cart-image" aria-hidden="true" />
              <div className="cart-product">
                <strong>{need.name}</strong>
                <small>Артикул: {need.id}</small>
                <span>{formatPrice(need.price)} / шт.</span>
                <small>Доступно для помощи {available - (cart[need.id] || 0)} уп.</small>
                <div className="cart-quantity" role="group" aria-label="Количество упаковок для приюта">
                  <button type="button" disabled={!cart[need.id]} onClick={() => updateHelp(need, cart[need.id], -1)}>−</button>
                  <span>{cart[need.id] || 0}</span>
                  <button type="button" disabled={cart[need.id] >= available} onClick={() => updateHelp(need, cart[need.id] || 0, 1)}>+</button>
                </div>
              </div>
              <strong>{formatPrice((cart[need.id] || 0) * need.price)}</strong>
            </div>
            </div>)}
          <a className="cart-choose" href="/shelter-help#needs">К списку помощи</a>
        </section>
        </section>
        <form className="cart-checkout" onChange={() => setConfirmed(false)} onSubmit={event => {event.preventDefault(); setConfirmed(true)}}>
          <h2>Оформление заказа</h2>
          <fieldset>
            <legend>Получатель</legend>
            <div className="cart-fields">
              <label>Имя*<input required autoComplete="given-name" /></label>
              <label>Фамилия<input autoComplete="family-name" /></label>
              <label>Телефон*<input required type="tel" autoComplete="tel" /></label>
              <label>E-mail*<input required type="email" autoComplete="email" /></label>
            </div>
            <label className="cart-choice"><input type="checkbox" checked={otherRecipient} onChange={event => setOtherRecipient(event.target.checked)} />Будет получать другой человек</label>
            {otherRecipient && <div className="cart-fields">
              <label>Имя получателя*<input required /></label>
              <label>Телефон получателя*<input required type="tel" /></label>
            </div>}
          </fieldset>
          <fieldset>
            <legend>Доставка личных покупок</legend>
            <div className="cart-fields">
              <label className="cart-city">Город<input required={lines.length > 0} autoComplete="address-level2" /></label>
              <label>Улица и дом<input required={lines.length > 0} autoComplete="address-line1" /></label>
              <label>Квартира<input autoComplete="address-line2" /></label>
            </div>
          </fieldset>
          <fieldset>
            <legend>Способ оплаты</legend>
            {['Картой онлайн', 'QR-код (СБП)', 'Наличными при получении'].map(method =>
              <label key={method} className="cart-choice"><input type="radio" name="payment" value={method} required />{method}</label>)}
          </fieldset>
          <div className="cart-summary">
          <div><span>Личные покупки</span><span>{formatPrice(total)}</span></div>
          <div><span>Помощь приютам</span><span>{formatPrice(helpTotal)}</span></div>
          <div className="cart-total" aria-live="polite">
            <div><strong>Итого:</strong><small>Товаров — {itemCount + help} шт.<br />Без учёта доставки</small></div>
            <strong>{formatPrice(total + helpTotal)}</strong>
          </div>
          {missingPrice && <p>В сумму входят товары с указанной ценой</p>}
          </div>
          <button className="cart-submit" disabled={!lines.length && !help}>Подтвердить заказ</button>
          {confirmed && (lines.length > 0 || help > 0) && <p role="status">Данные проверены. Отправка и оплата заказа пока недоступны.</p>}
        </form>
      </div>
    </main>
    <Footer />
  </div>
}
