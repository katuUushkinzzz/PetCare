import './ProductCard.css'
import imgHeart from './assets/imgHeart.svg'
import filledHeart from './assets/imgHeartFilled.svg'
import cartIcon from './assets/imgCartIcon2.svg'
export default function ProductCard({ product, productId = product.id, favorite, onFavorite, onAdd }) {
  const productLink = '/product?id=' + encodeURIComponent(productId)
  const heart = <button type="button" className={onAdd ? 'catalog-heart' : 'product-favorite'}
    aria-label={`Избранное: ${product.name}`} aria-pressed={favorite} onClick={onFavorite}>
    <img src={favorite ? filledHeart : imgHeart} alt="" width="20" height="20" />
  </button>
  return (
          <article className="product-card" data-name="Card">
            <div className="product-image" data-name="Img">
              <a className="product-image-link" href={productLink} aria-label={`Открыть товар: ${product.name}`} />
              {onAdd && heart}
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
              {onAdd ? <button className="catalog-cart" aria-label="Добавить в корзину" onClick={onAdd}>
                <img src={cartIcon} alt="" width="32" height="32" />
              </button> : heart}
            </div>
          </article>
  )
}

