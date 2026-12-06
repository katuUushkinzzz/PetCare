import Header from './Header'
import Footer from './Footer'
import ProductCard from './ProductCard'
import useFavorites from './useFavorites'
import useApiProducts from './useApiProducts'
import { productById as byId } from './productById'
import { addToCart } from './cart'
import titleHeart from './assets/favorites-title.svg'
import arrow from './assets/favorites-arrow.svg'
import './Favorites.css'

const forms = { one: 'товар', few: 'товара', many: 'товаров' }
const plural = new Intl.PluralRules('ru')

export default function Favorites() {
  const { favorites, toggleFavorite } = useFavorites()
  const apiProducts = useApiProducts()
  const ids = favorites.filter(id => apiProducts?.has(id) || byId.has(id))
  return <div className="catalog-page">
    <div className="catalog-header"><Header favoritesPage favorites={ids.length} /></div>
    <main className="favorites-main">
      <div className="favorites-nav">
        <nav aria-label="Хлебные крошки"><a href="/">Главная</a> / <strong>Избранное</strong></nav>
        <a className="favorites-catalog" href="/catalog">В каталог <img src={arrow} alt="" /></a>
      </div>
      <div className="favorites-heading">
        <img src={titleHeart} alt="" width="54" height="49" />
        <h1>Избранное</h1>
        <span aria-live="polite">{ids.length} {forms[plural.select(ids.length)]}</span>
      </div>
      <p className="favorites-subtitle">Все, что понравилось вашему питомцу</p>
      {ids.length ? <div className="favorites-grid">
        {ids.map(id => <ProductCard key={id} product={apiProducts?.get(id) ?? byId.get(id)} productId={id} favorite
          onFavorite={() => toggleFavorite(id)} onAdd={() => addToCart(id)} />)}
      </div> : <p className="favorites-empty">Здесь пока нет товаров. Нажмите на сердечко у товара, чтобы добавить его в избранное</p>}
    </main>
    <Footer />
  </div>
}
