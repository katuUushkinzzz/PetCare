import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Catalog from './Catalog.jsx'
import Favorites from './Favorites.jsx'

const routes = {
  '/catalog': [Catalog, 'Каталог'],
  '/favorites': [Favorites, 'Избранное'],
}
const [Page, title] = routes[location.pathname.replace(/\/$/, '')] || [App, '']
if (title) document.title = title + ' — PetCare'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
