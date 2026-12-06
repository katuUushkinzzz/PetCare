import { useState } from 'react'
import Header from './Header'
import Footer from './Footer'
import useFavorites from './useFavorites'
import { addToCart, changeQuantity } from './cart'
import { parseProductId, productById } from './productById'
import ProductCard from './ProductCard'
import chevron from './assets/imgChevronRight.svg'
import heart from './assets/imgHeart.svg'
import filledHeart from './assets/imgHeartFilled.svg'
import './ProductPage.css'

export default function ProductPage() {
  const id = parseProductId(new URLSearchParams(location.search).get('id'))
  const product = productById.get(id)
  const { favorites, toggleFavorite } = useFavorites()
  const [added, setAdded] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [first, setFirst] = useState(0)
  const isFavorite = favorites.includes(id)
  const price = product?.amount ?? product?.price
  const related = Array.from(productById).filter(([key, item]) => key !== id && item.tags)

  return (
    <div className="catalog-page">
      <div className="catalog-header"><Header favorites={favorites.length} /></div>
      <main className="product-page">
        <nav aria-label="Хлебные крошки">
          <a href="/">Главная</a> / <a href="/catalog">Каталог</a> / <strong>{product?.name ?? 'Товар'}</strong>
        </nav>
        {product ? (
          <>
          <article className="product-page-layout">
            <div className="product-gallery" aria-label="Фотографии товара пока отсутствуют">
              <div className="product-page-photo" />
              <div className="product-thumbnails" aria-hidden="true"><span /><span /><span /></div>
            </div>
            <div className="product-overview">
              <p className="product-page-meta">Артикул: {id}</p>
              <h1>{product.name}</h1>
              <p className="product-page-price">{price == null ? 'Цена не указана' : Number(price).toLocaleString('ru-RU') + ' ₽'}</p>
              <p className="product-description-label">Описание:</p>
              <div className="product-description-lines" aria-hidden="true"><span /><span /></div>
              <div className="product-page-actions">
                <div className="product-quantity" role="group" aria-label="Количество товара">
                  <button type="button" aria-label="Уменьшить количество" disabled={quantity === 1} onClick={() => setQuantity(quantity - 1)}>−</button>
                  <span aria-live="polite">{quantity}</span>
                  <button type="button" aria-label="Увеличить количество" onClick={() => setQuantity(quantity + 1)}>+</button>
                </div>
                <button type="button" className="product-page-buy" onClick={() => {
                  changeQuantity(id, quantity)
                  setAdded(count => count + quantity)
                }}>В корзину</button>
                <button type="button" className="product-page-favorite" aria-label="В избранное"
                  aria-pressed={isFavorite} onClick={() => toggleFavorite(id)}>
                  <img src={isFavorite ? filledHeart : heart} alt="" width="20" height="20" />
                </button>
              </div>
              {added > 0 && <p className="product-page-notice" role="status">Добавлено: {added} шт. <a href="/cart">Перейти в корзину</a></p>}
            </div>
          </article>
          <section className="product-page-section"><h2>О товаре</h2>
            {product.description ? <p>{product.description}</p> : <div className="product-section-line" aria-hidden="true" />}
          </section>
          <section className="product-page-section"><h2>Характеристики</h2>
            <div className="product-section-line" aria-hidden="true" />
          </section>
          <section className="product-related">
            <div className="product-related-heading">
              <h2>Похожие товары</h2>
              <div className="product-related-controls">
                <button type="button" className="pet-arrow previous" aria-label="Предыдущий товар" onClick={() => setFirst((first + related.length - 1) % related.length)}><img src={chevron} alt="" /></button>
                <button type="button" className="pet-arrow" aria-label="Следующий товар" onClick={() => setFirst((first + 1) % related.length)}><img src={chevron} alt="" /></button>
              </div>
            </div>
            <div className="product-related-grid">
              {[0, 1, 2].map(offset => {
                const [key, item] = related[(first + offset) % related.length]
                return <ProductCard key={key} product={item} productId={key} favorite={favorites.includes(key)}
                  onFavorite={() => toggleFavorite(key)} onAdd={() => addToCart(key)} />
              })}
            </div>
          </section>
          </>
        ) : <><h1>Товар не найден</h1><a className="product-page-return" href="/catalog">Вернуться в каталог</a></>}
      </main>
      <Footer />
    </div>
  )
}
