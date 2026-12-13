import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Catalog from './Catalog.jsx'
import Account from './Account.jsx'
import AdminOrders from './AdminOrders.jsx'
import { getSession, loadSession } from './auth'
import Favorites from './Favorites.jsx'
import Cart from './Cart.jsx'
import ProductPage from './ProductPage.jsx'
import ShelterHelp from './ShelterHelp.jsx'
import About from './About.jsx'
import PageFeedback from './PageFeedback.jsx'

const routes = {
  '/about': [About, 'О нас'],
  '/admin/orders': [AdminOrders, 'Управление заказами'],
  '/catalog': [Catalog, 'Каталог'],
  '/favorites': [Favorites, 'Избранное'],
  '/cart': [Cart, 'Корзина'],
  '/product': [ProductPage, 'Карточка товара'],
  '/shelter-help': [ShelterHelp, 'Помощь приютам'],
}
loadSession().then(() => {
  const path = location.pathname.replace(/\/$/, '')
  const [Page, title] = path === '/account' && getSession()
    ? [Account, 'Личный кабинет']
    : routes[path] || [App, '']
  if (title) document.title = title + ' — PetCare'

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <Page />
      <PageFeedback />
    </StrictMode>,
  )
})
