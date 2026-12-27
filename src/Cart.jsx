import { useRef, useState } from 'react'
import { available, updateHelp } from './shelterNeeds'
import { maxProductQuantity, quantityLimitMessage } from './cartLimits'
import useShelters from './useShelters'
import Header from './Header'
import Footer from './Footer'
import useFavorites from './useFavorites'
import useApiProducts from './useApiProducts'
import { useCart, changeQuantity, removeFromCart, removeHelpFromCart, refreshCart } from './cart'
import { getSession } from './auth'
import { emailFormatHint, isValidEmail, normalizePhone, phoneFormatHint } from './contactValidation'
import { productById, parseProductId } from './productById'
import { productArticle } from './productArticle'
import heartOutline from './assets/imgHeart.svg'
import './Cart.css'

const formatPrice = amount => amount.toLocaleString('ru-RU') + ' ₽'
const requiredMessages = {
  firstName: 'Введите имя',
  phone: 'Введите телефон',
  email: 'Введите электронную почту',
  recipientName: 'Введите имя получателя',
  recipientPhone: 'Введите телефон получателя',
  city: 'Укажите город',
  street: 'Укажите улицу и дом',
}

function CheckoutField({ label, name, error, className = '', ...inputProps }) {
  const id = 'checkout-' + name
  const errorId = id + '-error'
  return <div className={`cart-field ${className}`}>
    <label htmlFor={id}>{label}</label>
    <input {...inputProps} id={id} name={name}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined} />
    {error && <span className="cart-field-error" id={errorId} role="alert">{error}</span>}
  </div>
}

export default function Cart() {
  const cart = useCart()
  const apiProducts = useApiProducts()
  const { favorites, toggleFavorite } = useFavorites()
  const [orderNumber, setOrderNumber] = useState(null)
  const { shelters, needs } = useShelters(orderNumber)
  const selectedNeeds = needs.filter(need => cart[need.id] > 0)
  const featured = shelters.find(shelter => shelter.featured)
  const openNeeds = needs.filter(need => (need.available ?? available) > 0)
  const suggestion = openNeeds.find(need => need.shelter === featured?.id) ?? openNeeds[0]
  const user = getSession()
  const hideKey = 'petcare.hideHelp.' + (user?.id ?? 'guest')
  const [hidden, setHidden] = useState(() => localStorage.getItem(hideKey) === '1')
  const [removingHelp, setRemovingHelp] = useState(false)
  const displayedNeeds = selectedNeeds.length || hidden || !suggestion ? selectedNeeds : [suggestion]
  const help = selectedNeeds.reduce((sum, need) => sum + cart[need.id], 0)
  const helpTotal = selectedNeeds.reduce((sum, need) => sum + cart[need.id] * need.price, 0)
  const [otherRecipient, setOtherRecipient] = useState(false)
  const [payment, setPayment] = useState('cash')
  const [checkoutError, setCheckoutError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [placing, setPlacing] = useState(false)
  const requestKey = useRef(null)
  function hideSuggestion(value) {
    setHidden(value)
    if (value) localStorage.setItem(hideKey, '1')
    else localStorage.removeItem(hideKey)
  }

  async function dismissHelp(need) {
    if (cart[need.id]) {
      setRemovingHelp(true)
      const removed = await removeHelpFromCart(need.needId)
      setRemovingHelp(false)
      if (!removed || selectedNeeds.length > 1) return
    }
    hideSuggestion(true)
  }
  const lines = Object.entries(cart).flatMap(([id, quantity]) => {
    const productId = parseProductId(id)
    const product = apiProducts?.get(productId) ?? productById.get(productId)
    return product ? [{ id, quantity, product, price: product.amount ?? (product.price == null ? null : Number(product.price)) }] : []
  })
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0)
  const missingPrice = lines.some(line => line.price == null)
  const hasPersonal = lines.length > 0
  const hasItems = hasPersonal || help > 0

  async function placeOrder(event) {
    event.preventDefault()
    if (placing || !user || !hasItems || missingPrice) return

    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    const errors = {}
    for (const [name, message] of Object.entries(requiredMessages)) {
      const field = form.elements.namedItem(name)
      if (field?.required && !field.value.trim()) errors[name] = message
    }
    if (data.email?.trim() && !isValidEmail(data.email)) errors.email = emailFormatHint
    for (const name of ['phone', 'recipientPhone']) {
      if (data[name]?.trim() && !normalizePhone(data[name])) errors[name] = phoneFormatHint
    }
    setFieldErrors(errors)
    const firstError = Object.keys(errors)[0]
    if (firstError) {
      form.elements.namedItem(firstError)?.focus()
      return
    }
    requestKey.current ??= crypto.randomUUID()
    setPlacing(true)
    setCheckoutError('')
    setOrderNumber(null)
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data, otherRecipient: hasPersonal && otherRecipient,
          payment: hasPersonal ? data.payment : 'reserve',
          requestKey: requestKey.current,
          totalKopecks: lines.reduce((sum, line) => sum + Math.round(line.price * 100) * line.quantity, 0)
            + selectedNeeds.reduce((sum, need) => sum + Math.round(need.price * 100) * cart[need.id], 0),
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? 'Не удалось оформить заказ')
      setOrderNumber(result.orderNumber)
      requestKey.current = null
      await refreshCart()
    } catch (issue) {
      setCheckoutError(issue instanceof SyntaxError ? 'Не удалось оформить заказ. Попробуйте ещё раз' : issue.message)
    } finally {
      setPlacing(false)
    }
  }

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
        <section className="cart-purchases" aria-labelledby="cart-purchases-title">
        <div className="cart-purchases-heading">
          <h2 id="cart-purchases-title">Покупки</h2>
          {user && !lines.length && <a href="/catalog">В каталог ›</a>}
        </div>
        {!lines.length && <p className="cart-empty">
          {user ? 'В корзине пока нет товаров.' :
            <><a href="/account">Войдите или зарегистрируйтесь</a>, чтобы добавлять товары в корзину.</>}
        </p>}
        <ul className="cart-items">{lines.map(({id, product, price, quantity}) =>
          <li key={id} className="cart-item">
            <div className="cart-image">
              {product.image && <img src={product.image} alt={product.name} width="180" height="180" loading="lazy" />}
            </div>
            <strong className="cart-product-name"><a href={'/product?id=' + encodeURIComponent(id)}>{product.name}</a></strong>
            <div className="cart-product">
              <small className="cart-article">Артикул: {product.article ?? productArticle(id)}</small>
              <span>{price != null ? formatPrice(price) + ' / шт.' : 'Цена не указана'}</span>
            </div>
            <div className="cart-line-summary">
              <div className="cart-quantity" role="group" aria-label={`Количество: ${product.name}`}>
                <button type="button" aria-label="Уменьшить количество" disabled={placing || quantity === 1} onClick={() => changeQuantity(id, -1)}>−</button>
                <span aria-live="polite">{quantity}</span>
                <button type="button" aria-label="Увеличить количество" disabled={placing || quantity >= maxProductQuantity} onClick={() => changeQuantity(id, 1)}>+</button>
              </div>
              <strong className="cart-price">{price != null ? formatPrice(price * quantity) : 'Цена не указана'}</strong>
              {quantity > maxProductQuantity && <small>{quantityLimitMessage}</small>}
            </div>
            <div className="cart-item-actions">
              <button type="button" aria-pressed={favorites.includes(parseProductId(id))}
                onClick={() => toggleFavorite(parseProductId(id))}>
                <svg className="cart-favorite-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                  <path d="M12 21C10.5 19.5 3 13.6 3 8.7a4.7 4.7 0 0 1 9-2 4.7 4.7 0 0 1 9 2c0 4.9-7.5 10.8-9 12.3Z" />
                </svg>
                В избранное
              </button>
              <button type="button" disabled={placing} onClick={() => removeFromCart(id)}>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7" /></svg>
                Удалить
              </button>
            </div>
          </li>)}</ul>
        </section>
        <section className="cart-help" id="shelter-needs">
          <h2>Помощь приютам <img src={heartOutline} alt="" width="27" height="27" /></h2>
          <p>Добавьте товары, которые сейчас нужны животным из приютов.</p>
          {displayedNeeds.map(need => <div className="cart-shelter" key={need.id}>
            <button type="button" className="cart-hide-help"
              disabled={placing || removingHelp || Boolean(cart[need.id] && !need.needId)}
              aria-label={cart[need.id] ? 'Убрать из корзины: ' + need.name : 'Скрыть рекомендацию'}
              title={cart[need.id] ? 'Убрать из корзины' : 'Скрыть рекомендацию'}
              onClick={() => dismissHelp(need)}>×</button>
            <h3>{shelters.find(shelter => shelter.id === need.shelter)?.name}</h3>
            <div className="cart-need">
              <div className="cart-image">
                {need.image && <img src={need.image} alt={need.name} width="180" height="180" loading="lazy" />}
              </div>
              <strong className="cart-product-name">{need.name}</strong>
              <div className="cart-product">
                <small className="cart-article">Артикул: {need.article ?? productArticle('help-' + need.id)}</small>
                <span>{formatPrice(need.price)} / шт.</span>
                <small>Доступно для помощи {Math.max(0, (need.available ?? available) - (cart[need.id] || 0))} уп.</small>
              </div>
              <div className="cart-line-summary">
                <div className="cart-quantity" role="group" aria-label="Количество упаковок для приюта">
                  <button type="button" aria-label="Уменьшить количество" disabled={placing || !cart[need.id]} onClick={() => updateHelp(need, cart[need.id], -1)}>−</button>
                  <span>{cart[need.id] || 0}</span>
                  <button type="button" aria-label="Увеличить количество" disabled={placing || (cart[need.id] || 0) >= (need.available ?? available)} onClick={() => updateHelp(need, cart[need.id] || 0, 1)}>+</button>
                </div>
                <strong className="cart-price">{formatPrice((cart[need.id] || 0) * need.price)}</strong>
              </div>
            </div>
            </div>)}
          {hidden && !help && suggestion && <button className="cart-show-help" type="button"
            onClick={() => hideSuggestion(false)}>Показать рекомендацию</button>}
          <a className="cart-choose" href="/shelter-help#needs">К списку помощи</a>
        </section>
        </section>
        <form className="cart-checkout" noValidate onChange={event => {
          setCheckoutError('')
          const name = event.target.name
          setFieldErrors(current => {
            if (!current[name]) return current
            const next = { ...current }
            delete next[name]
            return next
          })
        }} onSubmit={placeOrder}>
          <h2>Оформление заказа</h2>
          <fieldset disabled={placing}>
            <legend>{hasPersonal ? 'Получатель' : 'Контактные данные'}</legend>
            <div className="cart-fields">
              <CheckoutField label="Имя*" name="firstName" required autoComplete="given-name" defaultValue={user?.firstName} error={fieldErrors.firstName} />
              <CheckoutField label="Фамилия" name="lastName" autoComplete="family-name" defaultValue={user?.lastName ?? ''} />
              <CheckoutField label="Телефон*" name="phone" required type="tel" autoComplete="tel" defaultValue={user?.phone ?? ''} error={fieldErrors.phone} />
              <CheckoutField label="E-mail*" name="email" required type="email" autoComplete="email" defaultValue={user?.email} error={fieldErrors.email} />
            </div>
            {hasPersonal && <label className="cart-choice"><input type="checkbox" checked={otherRecipient} onChange={event => setOtherRecipient(event.target.checked)} />Будет получать другой человек</label>}
            {hasPersonal && otherRecipient && <div className="cart-fields">
              <CheckoutField label="Имя получателя*" name="recipientName" required error={fieldErrors.recipientName} />
              <CheckoutField label="Телефон получателя*" name="recipientPhone" required type="tel" error={fieldErrors.recipientPhone} />
            </div>}
          </fieldset>
          {hasPersonal && <fieldset disabled={placing}>
            <legend>Доставка личных покупок</legend>
            <div className="cart-fields">
              <CheckoutField className="cart-city" label="Город" name="city" required autoComplete="address-level2" defaultValue={user?.city ?? ''} error={fieldErrors.city} />
              <CheckoutField label="Улица и дом" name="street" required autoComplete="address-line1" error={fieldErrors.street} />
              <CheckoutField label="Квартира" name="apartment" autoComplete="address-line2" />
            </div>
          </fieldset>}
          {hasPersonal && <fieldset disabled={placing}>
            <legend>Способ оплаты</legend>
            <label className="cart-choice"><input type="radio" name="payment" value="online" checked={payment === 'online'} onChange={event => setPayment(event.target.value)} />Картой онлайн</label>
            <label className="cart-choice"><input type="radio" name="payment" value="sbp" checked={payment === 'sbp'} onChange={event => setPayment(event.target.value)} />QR-код (СБП)</label>
            <label className="cart-choice"><input type="radio" name="payment" value="cash" checked={payment === 'cash'} onChange={event => setPayment(event.target.value)} />Наличными при получении</label>
            {payment !== 'cash' && <p className="cart-checkout-notes">Способ оплаты сохранится в заказе. Списания пока не будет.</p>}
          </fieldset>}
          <div className="cart-summary">
          <div><span>Личные покупки</span><span>{formatPrice(total)}</span></div>
          <div><span>Помощь приютам</span><span>{formatPrice(helpTotal)}</span></div>
          <div className="cart-total" aria-live="polite">
            <div><strong>Итого:</strong><small>Товаров — {itemCount + help} шт.{hasPersonal && <><br />Без учёта доставки</>}</small></div>
            <strong>{formatPrice(total + helpTotal)}</strong>
          </div>
          {missingPrice && <p>В сумму входят товары с указанной ценой</p>}
          </div>
          {(help > 0 || !user) && <div className="cart-checkout-notes">
            {help > 0 && <p>Товары для приютов будут зарезервированы. Онлайн-оплата не списывается.</p>}
            {!user && <p><a href="/account">Войдите в аккаунт</a>, чтобы оформить заказ.</p>}
          </div>}
          {user && hasItems && <button className="cart-submit" disabled={placing || removingHelp || missingPrice}>
            {placing ? 'Оформляем заказ…' : help && !hasPersonal ? 'Зарезервировать помощь' : 'Подтвердить заказ'}
          </button>}
          {checkoutError && <p role="alert">{checkoutError}</p>}
          {orderNumber && !hasItems && <div className="cart-order-success">
            <span className="cart-order-success-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="m3.5 8 3 3 6-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <strong role="status">Заказ №{orderNumber} оформлен</strong>
            <a href="/account?tab=orders">Мои заказы <span aria-hidden="true">→</span></a>
          </div>}
        </form>
      </div>
    </main>
    <Footer />
  </div>
}
