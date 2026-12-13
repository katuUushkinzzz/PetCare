import PetCategories from './PetCategories'
import imgRectangle from './assets/imgRectangle.png'
import imgLogo1 from './assets/imgLogo1.svg'
import imgPetcareOutlineSprig1 from './assets/imgPetcareOutlineSprig1.svg'
import imgVector1 from './assets/imgVector1.svg'
import imgPetcareOliveBranch1 from './assets/imgPetcareOliveBranch1.svg'
import imgPetcareDrawnHeart1 from './assets/imgPetcareDrawnHeart1.svg'
import imgVector2 from './assets/imgVector2.svg'
import imgGroup from './assets/imgGroup.svg'
import imgGroup1 from './assets/imgGroup1.svg'
import imgVector3 from './assets/imgVector3.svg'
import imgGroup2 from './assets/imgGroup2.svg'
import imgGroup3 from './assets/imgGroup3.svg'
import imgGroup4 from './assets/imgGroup4.svg'
import imgGroup5 from './assets/imgGroup5.svg'
import imgGroup6 from './assets/imgGroup6.svg'
import imgGroup7 from './assets/imgGroup7.svg'
import imgGroup8 from './assets/imgGroup8.svg'
import imgGroup9 from './assets/imgGroup9.svg'
import Header from './Header'
import Footer from './Footer'
import ProductCard from './ProductCard'
import { addToCart } from './cart'
import useFavorites from './useFavorites'
import { products } from './products'
import useApiProducts from './useApiProducts'
import './App.css'
import './HeroArtwork.css'
export default function App() {
  const apiProducts = useApiProducts()
  const { favorites, toggleFavorite } = useFavorites()
  return (
    <div className="home-page" data-name="Главная страница">
      <div className="catalog-header">
        <Header favorites={favorites.length} />
      </div>
      <div className="hero" data-name="Hero">
        <div className="hero-scene" data-name="Main_frame">
          <a href="/shelter-help" className="hero-action" data-name="Button">
            <span className="hero-action-label">
              Как мы помогаем
            </span>
          </a>
          <div className="hero-copy">
            <div className="hero-brand" data-name="Logo">
              <p className="hero-wordmark">
                <span className="hero-brand-accent">Pet</span>
                <span className="hero-brand-name">Care</span>
              </p>
              <div className="hero-brand-icon" data-name="logo">
                <img alt="" className="image-fill" src={imgLogo1} />
              </div>
            </div>
            <p className="hero-title">
              Всё для тех, кого мы любим
            </p>
            <p className="hero-description">
              Товары для счастливой жизни питомцев и возможность помочь животным, которые ждут свой дом.
            </p>
          </div>
          <div className="hero-sprig-placement">
            <div className="hero-sprig-angle">
              <div className="hero-sprig" data-name="petcare-outline-sprig 1">
                <img alt="" className="image-fill" src={imgPetcareOutlineSprig1} />
              </div>
            </div>
          </div>
          <div className="hero-peach-frame" data-name="petcare-peach-shape 1" />
          <div className="hero-peach-shape" data-name="Vector">
            <img alt="" className="image-fill" src={imgVector1} />
          </div>
          <div className="hero-olive-placement" style={{ containerType: "size" }}>
            <div className="hero-olive-angle">
              <div className="hero-artwork" data-name="petcare-olive-branch 1">
                <img alt="" className="image-fill" src={imgPetcareOliveBranch1} />
              </div>
            </div>
          </div>
          <div className="hero-sand-frame" data-name="petcare-sand-shape 1" />
          <div className="hero-heart-placement" style={{ containerType: "size" }}>
            <div className="hero-heart-angle">
              <div className="hero-artwork" data-name="petcare-drawn-heart 1">
                <img alt="" className="image-fill" src={imgPetcareDrawnHeart1} />
              </div>
            </div>
          </div>
          <div className="hero-sand-shape" data-name="Vector">
            <img alt="" className="image-fill" src={imgVector2} />
          </div>
          <div className="hero-paw-trail" data-name="petcare-paw-trail 1">
            <div className="hero-first-paw" style={{ containerType: "size" }}>
              <div className="hero-first-paw-angle">
                <div className="hero-artwork" data-name="Group">
                  <img alt="" className="image-fill" src={imgGroup} />
                </div>
              </div>
            </div>
            <div className="hero-second-paw" style={{ containerType: "size" }}>
              <div className="hero-second-paw-angle">
                <div className="hero-artwork" data-name="Group">
                  <img alt="" className="image-fill" src={imgGroup1} />
                </div>
              </div>
            </div>
          </div>
          <div className="hero-dog-frame" data-name="Rectangle">
            <div className="image-crop">
              <img alt="" className="hero-dog" src={imgRectangle} />
            </div>
          </div>
        </div>
        <div className="hero-branch" data-name="petcare-fine-branch 1">
          <div className="hero-branch-stem" data-name="Vector">
            <div className="hero-stem-inset">
              <img alt="" className="image-stretch" src={imgVector3} />
            </div>
          </div>
          <div className="hero-leaves" data-name="Group">
            <div className="hero-leaf-1" style={{ containerType: "size" }}>
              <div className="hero-leaf-1-angle">
                <div className="hero-artwork" data-name="Group">
                  <div className="hero-leaf-1-inset">
                    <img alt="" className="image-stretch" src={imgGroup2} />
                  </div>
                </div>
              </div>
            </div>
            <div className="hero-leaf-2" style={{ containerType: "size" }}>
              <div className="hero-leaf-2-angle">
                <div className="hero-artwork" data-name="Group">
                  <div className="hero-leaf-2-inset">
                    <img alt="" className="image-stretch" src={imgGroup3} />
                  </div>
                </div>
              </div>
            </div>
            <div className="hero-leaf-3" style={{ containerType: "size" }}>
              <div className="hero-leaf-3-angle">
                <div className="hero-artwork" data-name="Group">
                  <div className="hero-leaf-3-inset">
                    <img alt="" className="image-stretch" src={imgGroup4} />
                  </div>
                </div>
              </div>
            </div>
            <div className="hero-leaf-4" style={{ containerType: "size" }}>
              <div className="hero-leaf-4-angle">
                <div className="hero-artwork" data-name="Group">
                  <div className="hero-leaf-4-inset">
                    <img alt="" className="image-stretch" src={imgGroup5} />
                  </div>
                </div>
              </div>
            </div>
            <div className="hero-leaf-5" style={{ containerType: "size" }}>
              <div className="hero-leaf-5-angle">
                <div className="hero-artwork" data-name="Group">
                  <div className="hero-leaf-5-inset">
                    <img alt="" className="image-stretch" src={imgGroup6} />
                  </div>
                </div>
              </div>
            </div>
            <div className="hero-leaf-6" style={{ containerType: "size" }}>
              <div className="hero-leaf-6-angle">
                <div className="hero-artwork" data-name="Group">
                  <div className="hero-leaf-6-inset">
                    <img alt="" className="image-stretch" src={imgGroup7} />
                  </div>
                </div>
              </div>
            </div>
            <div className="hero-leaf-7" style={{ containerType: "size" }}>
              <div className="hero-leaf-7-angle">
                <div className="hero-artwork" data-name="Group">
                  <div className="hero-leaf-7-inset">
                    <img alt="" className="image-stretch" src={imgGroup8} />
                  </div>
                </div>
              </div>
            </div>
            <div className="hero-leaf-8" style={{ containerType: "size" }}>
              <div className="hero-leaf-8-angle">
                <div className="hero-artwork" data-name="Group">
                  <div className="hero-leaf-8-inset">
                    <img alt="" className="image-stretch" src={imgGroup9} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <PetCategories />
      <div className="bestsellers" id="bestsellers" data-name="Best selling products">
        <p className="bestsellers-title">
          Хиты продаж
        </p>
        <div className="bestsellers-grid" data-name="Cards">
          {products.map(product => <ProductCard key={product.id} product={apiProducts?.get('hit-' + product.id) ?? product} productId={'hit-' + product.id}
            favorite={favorites.includes('hit-' + product.id)}
            onFavorite={() => toggleFavorite('hit-' + product.id)}
            onAdd={() => addToCart('hit-' + product.id)} />)}
        </div>
      </div>
      <Footer />
    </div>
  );
}
