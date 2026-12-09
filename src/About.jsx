import Header from './Header'
import Footer from './Footer'
import useFavorites from './useFavorites'
import paw from './assets/about-paw.svg'
import shelter from './assets/about-shelter.svg'
import checklist from './assets/about-checklist.svg'
import puppy from './assets/about-puppy.png'
import phone from './assets/about-phone.svg'
import circle from './assets/about-circle.svg'
import mail from './assets/about-mail.svg'
import arrow from './assets/about-arrow.svg'
import './About.css'

const missionCards = [
  { icon: paw, title: 'Забота о питомцах', text: 'Товары для питания, игр и комфортной жизни.' },
  { icon: shelter, title: 'Поддержка приютов', text: 'Помощь товарами по актуальным потребностям.' },
  { icon: checklist, title: 'Прозрачная помощь', text: 'Количество, прогресс и статусы передачи в одном месте.' },
]

export default function About() {
  const { favorites } = useFavorites()

  return (
    <div className="catalog-page about-page">
      <div className="catalog-header"><Header about favorites={favorites.length} /></div>
      <main>
        <div className="about-heading">
          <nav aria-label="Хлебные крошки"><a href="/">Главная</a> / <strong>О нас</strong></nav>
          <h1>О нас</h1>
        </div>

        <section className="about-mission" id="mission">
          <h2>Наша миссия</h2>
          <p>Объединить повседневную заботу о питомцах и адресную помощь приютам.</p>
          <div className="about-cards">
            {missionCards.map(({ icon, title, text }) => (
              <article key={title}>
                <img src={icon} width="70" height="70" alt="" />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about-help">
          <img className="about-puppy" src={puppy} width="585" height="390" alt="Щенок прижался лапой к сетке вольера" />
          <div className="about-instructions">
            <div className="about-steps">
              <h2>Помощь приютам</h2>
              <p>Выберите приют, посмотрите его потребности и добавьте нужные товары в корзину помощи.</p>
              <ol>
                <li>Выберите приют</li>
                <li>Добавьте нужные товары</li>
                <li>Следите за передачей помощи</li>
              </ol>
            </div>
            <a className="about-needs-link" href="/shelter-help#needs">Посмотреть потребности</a>
          </div>
        </section>

        <section className="about-contacts" id="contacts" aria-labelledby="contacts-title">
          <div>
            <h2 id="contacts-title">Контакты</h2>
            <p>Поможем с выбором товаров и вопросом о заказе.</p>
          </div>
          <a href="tel:+79281413898">
            <img src={phone} alt="" />
            <span><small>Позвоните нам</small><span>+7 928 141-38-98</span></span>
            <img src={arrow} alt="" />
          </a>
          <a href="mailto:zlobi@sfedu.ru">
            <span className="about-envelope"><img src={circle} alt="" /><img src={mail} alt="" /></span>
            <span><small>Напишите нам</small><span>zlobi@sfedu.ru</span></span>
            <img src={arrow} alt="" />
          </a>
        </section>
      </main>
      <Footer />
    </div>
  )
}
