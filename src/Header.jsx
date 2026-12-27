import { useEffect, useRef, useState } from 'react'
import useApiProducts from './useApiProducts'
import { visibleCatalogProducts } from './catalogProducts'
import { productArticle } from './productArticle'
import AuthDialog from './AuthDialog'
import { getSession } from './auth'
import './Header.css'
import imgLogo from './assets/imgLogo.svg'
import imgSearch from './assets/imgSearch.svg'
import imgAccountIcon1 from './assets/imgAccountIcon1.svg'
import activeProfile from './assets/profile-active.svg'
import imgVector from './assets/imgVector.svg'
import activeHeart from './assets/favorites-active.svg'
import { cartSignInEvent, useCartSummary } from './cart'
import useFavorites from './useFavorites'
import imgCartIcon1 from './assets/imgCartIcon1.svg'
import imgPhone from './assets/imgPhone.svg'
import imgMail from './assets/imgMail.svg'
import imgDiversity1 from './assets/imgDiversity1.svg'

function Suggestions({ query }) {
  const products = useApiProducts('catalog')
  const words = query.toLowerCase().replaceAll('ё', 'е').trim().split(/\s+/)
  const items = products ? [...products.values()] : visibleCatalogProducts
  const matches = items.filter(item => {
    const text = [item.name, item.brand, item.article ?? productArticle(item.id)].join(' ').toLowerCase().replaceAll('ё', 'е')
    return words.every(word => text.includes(word))
  }).slice(0, 5)
  if (!matches.length) return null
  return <div className="search-suggestions">
    {matches.map(item => <a key={item.id} href={'/product?id=' + encodeURIComponent(item.id)}>
      {item.image && <img src={item.image} alt="" />}
      <span>{item.name}<small>{item.price} ₽</small></span>
    </a>)}
  </div>
}

function CountBadge({ count = 0 }) {
  return <span className="header-count"><span className="header-count-value">{count}</span></span>
}

export default function Header({ catalog = false, account = false, favoritesPage = false, shelterHelp = false, about = false, favorites = 0 }) {
  const { count: cart, error: cartError } = useCartSummary()
  const { error: favoritesError } = useFavorites()
  const searchInput = useRef(null)
  const [suggesting, setSuggesting] = useState(false)
  const [query, setQuery] = useState(() => new URLSearchParams(location.search).get('q') || '')
  const [authSource, setAuthSource] = useState(() => /^\/account\/?$/.test(location.pathname) && !getSession() ? 'account' : null)

  useEffect(() => {
    const openCartSignIn = () => setAuthSource('cart')
    window.addEventListener(cartSignInEvent, openCartSignIn)
    return () => window.removeEventListener(cartSignInEvent, openCartSignIn)
  }, [])

  function openAccount(event) {
    if (getSession()) return
    event.preventDefault()
    setAuthSource('account')
  }

  function dismissAuth() {
    if (/^\/account\/?$/.test(location.pathname)) history.replaceState(null, '', '/')
    setAuthSource(null)
  }

  function clearSearch() {
    setQuery('')
    searchInput.current.focus()
  }
  return (
    <header>
        <div className="header-bar" data-name="Header 2">
          <div className="brand-lockup" data-name="Logo">
            <p className="header-wordmark">
              <span className="brand-accent">Pet</span>
              <span className="brand-name">Care</span>
            </p>
            <div className="header-brand-icon" data-name="logo">
              <img alt="" className="image-fill" src={imgLogo} />
            </div>
          </div>
          <div className="header-menu" data-name="Menu">
            <a href="/" aria-current={catalog || account || favoritesPage || shelterHelp || about ? undefined : 'page'} className="menu-link">Главная</a>
            <a href="/catalog" aria-current={catalog ? 'page' : undefined} className="menu-link">Каталог</a>
            <a href="/shelter-help" aria-current={shelterHelp ? 'page' : undefined} className="menu-link menu-link-wide">Помощь приютам</a>
            <a href="/about" aria-current={about ? 'page' : undefined} className="menu-link menu-link-wide">О нас</a>
          </div>
          <div className="header-actions" data-name="Input+ icons">
            <form className="header-search" role="search" action="/catalog" autoComplete="off"
              onFocus={() => setSuggesting(true)} onInput={() => setSuggesting(true)}
              onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setSuggesting(false)
              }}
              onKeyDown={event => {
                if (event.key === 'Escape') setSuggesting(false)
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  const nodes = [searchInput.current, ...event.currentTarget.querySelectorAll('.search-suggestions a')]
                  if (nodes.length < 2) return
                  event.preventDefault()
                  const direction = event.key === 'ArrowDown' ? 1 : -1
                  nodes[(nodes.indexOf(event.target) + direction + nodes.length) % nodes.length].focus()
                }
              }}>
              <input ref={searchInput} className="header-search-hint" type="text" inputMode="search" name="q" placeholder="Поиск по товарам" aria-label="Поиск по товарам" value={query} onChange={event => setQuery(event.target.value)} />
              {query && (
                <button type="button" className="header-search-clear" aria-label="Очистить поиск" onClick={clearSearch}>×</button>
              )}
              <button type="submit" className="header-search-trigger" aria-label="Найти товары">
                <span className="header-search-icon">
                  <img alt="" className="image-fill" src={imgSearch} />
                </span>
              </button>
              {suggesting && query.trim() && <Suggestions query={query} />}
            </form>
            <div className="header-tools" data-name="Icons">
              <a href="/account" className="header-tool" aria-label="Личный кабинет" aria-current={account ? 'page' : undefined} onClick={openAccount}>
                <img alt="" className="image-fill" src={account ? activeProfile : imgAccountIcon1} />
              </a>
              <a href="/favorites" aria-label="Избранное" aria-current={favoritesPage ? 'page' : undefined} className="header-small-icon" data-name="heart">
                <div className="header-heart-position" data-name="Vector">
                  <div className="header-heart-inset">
                    <img alt="" className="image-stretch" src={favoritesPage ? activeHeart : imgVector} />
                  </div>
                </div>
                <CountBadge key={favorites} count={favorites} />
              </a>
              <a href="/cart" className="header-tool" aria-label={`Корзина, товаров: ${cart}`} aria-current={location.pathname.replace(/\/$/, '') === '/cart' ? 'page' : undefined}>
                <img alt="" className="image-fill" src={imgCartIcon1} />
                <CountBadge key={cart} count={cart} />
              </a>
            </div>
          </div>
        </div>
        <div className="header-contacts" data-name="Header 1">
          <div className="header-contact-group" data-name="Icons+ text">
            <div className="brand-lockup" data-name="Icon+ text">
              <div className="header-small-icon" data-name="phone">
                <img alt="" className="image-fill" src={imgPhone} />
              </div>
              <p className="header-contact-text">
                +7 928 141 38 98
              </p>
            </div>
            <div className="header-email" data-name="Icon+ text">
              <div className="header-mail-icon" data-name="mail">
                <img alt="" className="image-fill" src={imgMail} />
              </div>
              <p className="header-email-text">
                zlobi@sfedu.ru
              </p>
            </div>
          </div>
          <div className="header-mission" data-name="Icon+ text">
            <div className="header-mission-icon" data-name="diversity_1">
              <img alt="" className="image-fill" src={imgDiversity1} />
            </div>
            <p className="header-contact-text">
              Помогаем животным вместе
            </p>
          </div>
        </div>
        {(cartError || favoritesError) && <p className="header-favorites-error" role="alert">{cartError || favoritesError}</p>}
        {authSource && <AuthDialog fromCart={authSource === 'cart'} onDismiss={dismissAuth} />}
    </header>
  )
}

