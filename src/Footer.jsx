import './Footer.css'
import imgVector6 from './assets/imgVector6.svg'
import imgVector7 from './assets/imgVector7.svg'
import imgLogo2 from './assets/imgLogo2.svg'
export default function Footer() {
  return (
      <footer className="site-footer" data-name="Footer">
        <div className="footer-decoration">
          <div className="footer-decoration-angle">
            <div className="footer-corner" data-name="Vector">
              <img alt="" className="image-fill" src={imgVector6} />
            </div>
          </div>
        </div>
        <div className="footer-paws" data-name="Vector">
          <img alt="" className="image-fill" src={imgVector7} />
        </div>
        <div className="footer-columns" data-name="Icons+ text">
          <div className="footer-intro" data-name="Logo+text+ icons">
            <div className="brand-lockup" data-name="Logo">
              <p className="footer-wordmark">
                <span className="brand-accent">Pet</span>
                <span className="brand-name">Care</span>
              </p>
              <div className="footer-logo-icon" data-name="logo">
                <img alt="" className="image-fill" src={imgLogo2} />
              </div>
            </div>
            <p className="footer-description">
              Заботимся о ваших питомцах и помогаем животным, которые ждут свой дом.
            </p>
          </div>
          <div className="footer-column" data-name="Text">
            <p className="footer-heading">
              О нас
            </p>
            <div className="footer-links" data-name="Text">
              <p className="footer-link">
                Наша миссия
              </p>
              <a className="footer-link" href="/shelter-help">Помощь приютам</a>
              <p className="footer-link">
                Контакты
              </p>
            </div>
          </div>
          <div className="footer-column" data-name="Text">
            <p className="footer-heading">
              Покупателям
            </p>
            <div className="footer-links" data-name="Text">
              <a className="footer-link" href="/catalog">Каталог товаров</a>
              <p className="footer-link">
                Хиты продаж
              </p>
              <a className="footer-link" href="/cart">Корзина</a>
              <p className="footer-link">
                Мои заказы
              </p>
            </div>
          </div>
          <div className="footer-contact-column" data-name="Text">
            <p className="footer-support-title" style={{ fontVariationSettings: '"CTGR" 0, "wdth" 100' }}>
              <span className="footer-title-emphasis">Помощь</span>
              <span className="footer-title-space">{` `}</span>
              <span className="footer-title-emphasis">и поддержка</span>
            </p>
            <div className="footer-help-links" data-name="Text">
              <p className="footer-support-link">
                Частые вопросы
              </p>
            </div>
          </div>
          <div className="footer-contact-column" data-name="Text">
            <p className="footer-contact-title">
              <span className="footer-contact-label">Контакты</span>
              <span className="footer-title-emphasis">{` `}</span>
            </p>
            <div className="footer-contact-list" data-name="Text">
              <div className="footer-contact-lines" data-name="Text">
                <p className="footer-phone">
                  +7 928 141-38-98
                </p>
                <p className="footer-email">
                  zlobi@sfedu.ru
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="section-heading" data-name="Text">
          <p className="footer-copyright">
            © 2026 PetCare. Все права защищены.
          </p>
          <div className="footer-policy-space" data-name="politicks" />
        </div>
      </footer>
  )
}

