import './Header.css'
import imgLogo from './assets/imgLogo.svg'
import imgSearch from './assets/imgSearch.svg'
import imgAccountIcon1 from './assets/imgAccountIcon1.svg'
import activeProfile from './assets/profile-active.svg'
import imgVector from './assets/imgVector.svg'
import activeHeart from './assets/favorites-active.svg'
import imgCartIcon1 from './assets/imgCartIcon1.svg'
import imgPhone from './assets/imgPhone.svg'
import imgMail from './assets/imgMail.svg'
import imgDiversity1 from './assets/imgDiversity1.svg'

function CountBadge({ count = 0 }) {
  return <span className="header-count"><span className="header-count-value">{count}</span></span>
}

export default function Header({ catalog = false, account = false, favoritesPage = false, shelterHelp = false, favorites = 0 }) {
  const cart = 0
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
            <a href="/" aria-current={catalog || account || favoritesPage || shelterHelp ? undefined : 'page'} className="menu-link">Главная</a>
            <a href="/catalog" aria-current={catalog ? 'page' : undefined} className="menu-link">Каталог</a>
            <a href="/shelter-help" aria-current={shelterHelp ? 'page' : undefined} className="menu-link menu-link-wide">Помощь приютам</a>
            <div className="header-menu-item" data-name="Text">
              <p className="header-menu-label">
                О нас
              </p>
            </div>
          </div>
          <div className="header-actions" data-name="Input+ icons">
            <div className="header-search" data-name="input">
              <p className="header-search-hint">{`Поиск по товарам `}</p>
              <div className="header-search-trigger" data-name="Icon+bg">
                <div className="header-search-icon" data-name="search">
                  <img alt="" className="image-fill" src={imgSearch} />
                </div>
              </div>
            </div>
            <div className="header-tools" data-name="Icons">
              <a href="/account" className="header-tool" aria-label="Личный кабинет" aria-current={account ? 'page' : undefined}>
                <img alt="" className="image-fill" src={account ? activeProfile : imgAccountIcon1} />
              </a>
              <a href="/favorites" aria-label="Избранное" aria-current={favoritesPage ? 'page' : undefined} className="header-small-icon" data-name="heart">
                <div className="header-heart-position" data-name="Vector">
                  <div className="header-heart-inset">
                    <img alt="" className="image-stretch" src={favoritesPage ? activeHeart : imgVector} />
                  </div>
                </div>
                <CountBadge count={favorites} />
              </a>
              <a href="/cart" className="header-tool" aria-label={`Корзина, товаров: ${cart}`} aria-current={location.pathname.replace(/\/$/, '') === '/cart' ? 'page' : undefined}>
                <img alt="" className="image-fill" src={imgCartIcon1} />
                <CountBadge count={cart} />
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
    </header>
  )
}

