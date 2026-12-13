import './ProductCard.css'
import imgHeart from './assets/imgHeart.svg'
import filledHeart from './assets/imgHeartFilled.svg'
import cartIcon from './assets/imgCartIcon2.svg'
export default function ProductCard({ product, productId = product.id, favorite, onFavorite, onAdd }) {
  const productLink = '/product?id=' + encodeURIComponent(productId)
  return (
          <article className="product-card" data-name="Card">
            <div className="product-image" data-name="Img">
              <a className="product-image-link" href={productLink} aria-label={`Открыть товар: ${product.name}`}>
                {product.image && <img key={product.image} className="product-photo photo-loading"
                  src={product.image} alt={product.name} loading="lazy" width="306" height="306"
                  onLoad={event => event.currentTarget.classList.remove('photo-loading')}
                  onError={event => event.currentTarget.classList.remove('photo-loading')} />}
              </a>
              <button type="button" className="catalog-heart" aria-label={`Избранное: ${product.name}`} aria-pressed={favorite} onClick={onFavorite}>
                <img src={favorite ? filledHeart : imgHeart} alt="" width="20" height="20" />
              </button>
            </div>
            <div className="product-details" data-name="Text+ icon">
              <div className="product-summary" data-name="Text">
                <p className="product-name">
                  <a href={productLink}>{product.name}</a>
                </p>
                {product.price && (<p className="product-price">
                  {product.price} ₽
                </p>)}
              </div>
              {onAdd && <button className="catalog-cart" aria-label="Добавить в корзину" onClick={onAdd}>
                <img src={cartIcon} alt="" width="32" height="32" />
              </button>}
            </div>
          </article>
  )
}

