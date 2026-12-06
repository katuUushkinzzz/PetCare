import { useRef, useState } from 'react'
import Header from './Header'
import Footer from './Footer'
import useFavorites from './useFavorites'
import { getSession, signOut } from './auth'
import userIcon from './assets/profile-user.svg'
import orderIcon from './assets/profile-orders.svg'
import helpIcon from './assets/profile-heart.svg'
import exitIcon from './assets/profile-exit.svg'
import avatar from './assets/profile-avatar.svg'
import paw from './assets/profile-paw.svg'
import './Account.css'

const fields = [
  ['firstName', 'Имя', 'given-name'], ['lastName', 'Фамилия', 'family-name'],
  ['email', 'Электронная почта', 'email'], ['phone', 'Телефон', 'tel', '+7 (___)___-__-__'],
  ['city', 'Город', 'address-level2', 'Начните вводить город'],
]
const tabs = [['Личные данные', userIcon], ['Мои заказы', orderIcon], ['Помощь приютам', helpIcon]]
const agePlural = new Intl.PluralRules('ru')
const ageUnits = { one: 'год', few: 'года', many: 'лет', other: 'года' }

function formatPetAge(age) {
  const value = String(age ?? '').trim()
  if (/^\d+(?:[.,]\d+)?$/.test(value)) {
    return value + ' ' + ageUnits[agePlural.select(Number(value.replace(',', '.')))]
  }
  return value
}

function readAccount(storageKey, user) {
  const initial = {
    profile: { firstName: user.firstName, lastName: '', email: user.email, phone: '', city: '' },
    pets: [],
  }
  try { return JSON.parse(localStorage.getItem(storageKey)) || initial }
  catch { return initial }
}
export default function Account() {
  const { favorites } = useFavorites()
  const user = getSession()
  const storageKey = 'petcare.account:' + user.email
  const [account, setAccount] = useState(() => readAccount(storageKey, user))
  const [profile, setProfile] = useState(account.profile)
  const [tab, setTab] = useState(() => new URLSearchParams(location.search).get('tab') === 'orders' ? 1 : 0)
  const [pet, setPet] = useState(null)
  const [notice, setNotice] = useState('')
  const [exitError, setExitError] = useState('')
  const nameInput = useRef(null)
  function save(next, message = '') {
    localStorage.setItem(storageKey, JSON.stringify(next))
    setAccount(next)
    setNotice(message)
  }
  function savePet(event) {
    event.preventDefault()
    const pets = pet.id ? account.pets.map(item => item.id === pet.id ? pet : item)
      : [...account.pets, {...pet, id:crypto.randomUUID()}]
    save({...account, pets}, '')
    setPet(null)
  }
  function removePet(id) {
    const pets = account.pets.filter(item => item.id !== id)
    save({...account, pets}, 'Питомец удалён')
    if (pet?.id === id) setPet(null)
  }
  async function exit(event) {
    event.preventDefault()
    setExitError('')
    try {
      await signOut()
      location.assign('/')
    } catch (issue) {
      setExitError(issue.message)
    }
  }
  return <div className="account-page">
    <div className="catalog-header"><Header account favorites={favorites.length} /></div>
    <main className="account-main">
      <nav aria-label="Хлебные крошки"><a href="/">Главная</a> / <b>Личный кабинет</b></nav>
      <h1>Личный кабинет</h1>
      <div className="account-columns">
        <aside>
          <div className="account-identity"><img src={avatar} alt="" /><div><b>{account.displayName || user.firstName}</b><small>Покупатель</small></div></div>
          {tabs.map(([label, icon], i) => <button key={label} aria-current={tab === i ? 'page' : undefined} onClick={() => {setTab(i); setNotice('')}}><img src={icon} alt="" />{label}</button>)}
          <hr/><a className="exit-account" href="/" onClick={exit}><img src={exitIcon} alt="" />Выйти</a>
          {exitError && <p role="alert">{exitError}</p>}
        </aside>
        {tab === 0 ? <div className="account-content">
          <section><h2>Личные данные</h2><p className="account-hint">Здесь можно обновить информацию о себе</p>
            <form onSubmit={e => {e.preventDefault(); save({...account, profile, displayName:profile.firstName})}}>
              <div className="account-fields">{fields.map(([key,label,autoComplete,placeholder]) =>
                <label key={key}>{label}<input ref={key === 'firstName' ? nameInput : undefined} type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'}
                  autoComplete={autoComplete} required={key === 'firstName'} placeholder={placeholder} value={profile[key]}
                  onChange={e => {setProfile({...profile, [key]:e.target.value}); setNotice('')}} /></label>)}</div>
              <div className="account-edit"><button type="button" onClick={() => nameInput.current.focus()}>Изменить</button></div>
              <button className="account-save">Сохранить изменения</button>
            </form>
          </section>
          <section className="account-pets"><h2>Мои питомцы</h2>
            {account.pets.map(item => <div className="account-pet" key={item.id}>
              <img src={paw} alt="" /><div><b>{item.name}</b><small>{[item.species, formatPetAge(item.age)].filter(Boolean).join(' — ')}</small></div>
              <div className="pet-row-actions">
                <button type="button" className="pet-edit" onClick={() => {setPet({...item});setNotice('')}}>Изменить</button>
                <button type="button" className="pet-delete" aria-label={`Удалить питомца «${item.name}»`}
                  title={`Удалить питомца «${item.name}»`} onClick={() => removePet(item.id)}>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7" />
                  </svg>
                </button>
              </div>
            </div>)}
            {pet ? <form className="pet-editor" onSubmit={savePet}>
              {Object.entries({name:'Кличка', species:'Вид питомца', age:'Возраст'}).map(([key,label]) =>
                <label key={key}>{label}<input autoFocus={key === 'name'} required={key !== 'age'} value={pet[key]} onChange={e => setPet({...pet,[key]:e.target.value})} /></label>)}
              <div className="pet-editor-actions">
                <button className="account-save">Сохранить питомца</button>
                <button type="button" onClick={() => setPet(null)}>Отмена</button>
                {pet.id && <button type="button" className="pet-remove" onClick={() => removePet(pet.id)}>Удалить питомца</button>}
              </div>
            </form> : <button className="pet-add" onClick={() => {setPet({name:'',species:'',age:''});setNotice('')}}>Добавить питомца +</button>}
          </section>
          <p className="account-status" role="status">{notice}</p>
        </div> : <section className="account-content">
          <h2>{tabs[tab][0]}</h2>
          <p className="account-hint">{tab === 1 ? 'У вас пока нет заказов' : 'У вас пока нет пожертвований'}</p>
        </section>}
      </div>
    </main><Footer />
  </div>
}
