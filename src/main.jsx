import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Catalog from './Catalog.jsx'

const Page = location.pathname.replace(/\/$/, '') === '/catalog' ? Catalog : App
if (Page === Catalog) document.title = 'Каталог — PetCare'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)