import { useEffect, useState } from 'react'
import Header from './Header'
import Footer from './Footer'
import useFavorites from './useFavorites'
import { addToCart, changeQuantity, useCart } from './cart'
import { maxProductQuantity, quantityLimitMessage } from './cartLimits'
import { parseProductId, productById } from './productById'
import ProductCard from './ProductCard'
import { productArticle } from './productArticle'
import { visibleCatalogProducts } from './catalogProducts'
import useApiProducts from './useApiProducts'
import chevron from './assets/imgChevronRight.svg'
import heart from './assets/imgHeart.svg'
import filledHeart from './assets/imgHeartFilled.svg'
import './ProductPage.css'

export default function ProductPage() {
  const id = parseProductId(new URLSearchParams(location.search).get('id'))
  const [apiProduct, setApiProduct] = useState(null)
  const [loading, setLoading] = useState(Boolean(id))
  const localProduct = productById.get(id)
  const product = apiProduct ?? localProduct
  const { favorites, toggleFavorite } = useFavorites()
  const cart = useCart()
  const added = cart[id] ?? 0
  const remaining = Math.max(0, maxProductQuantity - added)
  const [requested, setQuantity] = useState(1)
  const quantity = Math.min(requested, remaining)
  const [first, setFirst] = useState(0)
  const [activePhoto, setActivePhoto] = useState(0)
  const isFavorite = favorites.includes(id)
  const price = apiProduct ? apiProduct.priceKopecks / 100 : localProduct?.amount ?? localProduct?.price
  const photo = apiProduct?.imageUrl ?? localProduct?.image
  const photos = apiProduct?.imageUrls?.length ? apiProduct.imageUrls : photo ? [photo] : []
  const article = apiProduct?.article ?? productArticle(id, apiProduct?.id)
  const characteristics = Object.entries(product?.characteristics ?? {})
    .filter(([name, value]) => name !== 'Артикул' && value != null && value !== '' && (!Array.isArray(value) || value.length > 0))
  if (article != null) characteristics.unshift(['Артикул', article])
  const description = product?.description?.trim()
  const category = apiProduct?.category ?? localProduct?.category
  const apiProducts = useApiProducts('catalog')
  const related = (apiProducts ? [...apiProducts.values()] : visibleCatalogProducts).filter(item => item.id !== id).sort((a, b) =>
    Number(b.category === category) - Number(a.category === category),
  )

  useEffect(() => {
    if (!id) return

    const controller = new AbortController()
    async function loadProduct() {
      try {
        const response = await fetch(`/api/products/${encodeURIComponent(id)}`, { signal: controller.signal })
        if (response.ok) setApiProduct(await response.json())
      } catch {
        // Keep showing the existing catalog data if the local API is unavailable.
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadProduct()
    return () => controller.abort()
  }, [id])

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
            <div className="product-gallery">
              <div className="product-page-photo">
                {photos.length > 0 && <img src={photos[activePhoto] ?? photos[0]} alt={product.name} width="436" height="436" />}
              </div>
              <div className="product-thumbnails">
                {Array.from({ length: Math.max(3, photos.length) }, (_, index) => photos[index] ? (
                  <button type="button" className="product-thumbnail" key={index}
                    aria-label={`Фото ${index + 1}`} aria-pressed={index === activePhoto} onClick={() => setActivePhoto(index)}>
                    <img src={photos[index]} alt="" loading="lazy" />
                  </button>
                ) : <span className="product-thumbnail" key={index} aria-hidden="true" />)}
              </div>
            </div>
            <div className="product-overview">
              <div className="product-overview-heading">
                <h1>{product.name}</h1>
                {article != null && <p className="product-page-meta">Артикул: {article}</p>}
              </div>
              <p className="product-page-price">{price == null ? 'Цена не указана' : Number(price).toLocaleString('ru-RU') + ' ₽'}</p>
              <div className="product-overview-description">
                <span>Описание:</span>
                {description && <p>{description.match(/^.+?[.!?](?=\s|$)/u)?.[0] ?? description}</p>}
              </div>
              <div className="product-page-actions">
                <div className="product-quantity" role="group" aria-label="Количество товара">
                  <button type="button" aria-label="Уменьшить количество" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)}>−</button>
                  <span aria-live="polite">{quantity}</span>
                  <button type="button" aria-label="Увеличить количество" disabled={quantity >= remaining} onClick={() => setQuantity(quantity + 1)}>+</button>
                </div>
                <button type="button" className="product-page-buy" disabled={!remaining} onClick={async () => {
                  if (await changeQuantity(id, quantity)) setQuantity(1)
                }}>В корзину</button>
                <button type="button" className="product-page-favorite" aria-label="В избранное"
                  aria-pressed={isFavorite} onClick={() => toggleFavorite(id)}>
                  <img src={isFavorite ? filledHeart : heart} alt="" width="20" height="20" />
                </button>
              </div>
              {quantity === remaining && <p className="product-page-notice">{quantityLimitMessage}</p>}
              {added > 0 && <p className="product-page-notice" role="status">В корзине: {added} шт. <a href="/cart">Перейти в корзину</a></p>}
            </div>
          </article>
          <section className="product-page-section"><h2>О товаре</h2>
            <p>{description || 'Описание пока не добавлено'}</p>
          </section>
          <section className="product-page-section product-specifications"><h2>Основные характеристики</h2>
            {characteristics.length ? (
              <dl className="product-characteristics">
                {characteristics.map(([name, value]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{(Array.isArray(value) ? value : [value]).map((entry, index) => (
                      <span key={index}>{typeof entry === 'object' && entry !== null ? JSON.stringify(entry) : String(entry ?? '')}</span>
                    ))}</dd>
                  </div>
                ))}
              </dl>
            ) : <p>Характеристики пока не добавлены</p>}
          </section>
          {related.length > 0 && <section className="product-related">
            <div className="product-related-heading">
              <h2>Похожие товары</h2>
              <div className="product-related-controls">
                <button type="button" className="pet-arrow previous" aria-label="Предыдущий товар" onClick={() => setFirst((first + related.length - 1) % related.length)}><img src={chevron} alt="" /></button>
                <button type="button" className="pet-arrow" aria-label="Следующий товар" onClick={() => setFirst((first + 1) % related.length)}><img src={chevron} alt="" /></button>
              </div>
            </div>
            <div className="product-related-grid">
              {Array.from({ length: Math.min(3, related.length) }, (_, offset) => {
                const item = related[(first + offset) % related.length]
                return <ProductCard key={item.id} product={item} favorite={favorites.includes(item.id)}
                  onFavorite={() => toggleFavorite(item.id)} onAdd={() => addToCart(item.id)} />
              })}
            </div>
          </section>}
          </>
        ) : loading ? <p role="status">Загружаем товар…</p>
          : <><h1>Товар не найден</h1><a className="product-page-return" href="/catalog">Вернуться в каталог</a></>}
      </main>
      <Footer />
    </div>
  )
}
