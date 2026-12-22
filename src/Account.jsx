import { useEffect, useRef, useState } from 'react'
import Header from './Header'
import Footer from './Footer'
import useFavorites from './useFavorites'
import AccountOrders from './AccountOrders'
import { getSession, signOut } from './auth'
import { emailFormatHint, isValidEmail, normalizePhone, phoneFormatHint } from './contactValidation'
import userIcon from './assets/profile-user.svg'
import orderIcon from './assets/profile-orders.svg'
import helpIcon from './assets/profile-heart.svg'
import exitIcon from './assets/profile-exit.svg'
import AccountAvatar from './AccountAvatar'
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

async function accountRequest(path = '', { method = 'GET', data, signal } = {}) {
  const response = await fetch('/api/account' + path, {
    method,
    signal,
    ...(method !== 'GET' && {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data ?? {}),
    }),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error ?? 'Не удалось сохранить данные')
  if (method === 'GET' && (!result.profile || !Array.isArray(result.pets))) {
    throw new Error('Не удалось загрузить данные кабинета')
  }
  return result
}

export default function Account() {
  const { favorites } = useFavorites()
  const user = getSession()
  const [account, setAccount] = useState(null)
  const [profile, setProfile] = useState(null)
  const [tab, setTab] = useState(() => new URLSearchParams(location.search).get('tab') === 'orders' ? 1 : 0)
  const [pet, setPet] = useState(null)
  const [notice, setNotice] = useState('')
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [profileErrors, setProfileErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [exitError, setExitError] = useState('')
  const nameInput = useRef(null)
  useEffect(() => {
    const controller = new AbortController()
    accountRequest('', { signal: controller.signal }).then(result => {
      if (controller.signal.aborted) return
      setAccount(result)
      setProfile(result.profile)
    }).catch(issue => {
      if (!controller.signal.aborted) setLoadError(issue.message)
    })
    return () => controller.abort()
  }, [])

  async function save(change) {
    if (busy) return
    setBusy(true)
    setNotice('')
    setError('')
    try { await change() }
    catch (issue) { setError(issue.message) }
    finally { setBusy(false) }
  }

  function saveProfile(event) {
    event.preventDefault()
    const errors = {}
    if (!profile.firstName.trim()) errors.firstName = 'Введите имя'
    if (!profile.email.trim()) errors.email = 'Введите почту'
    else if (!isValidEmail(profile.email)) errors.email = emailFormatHint
    if (profile.phone.trim() && !normalizePhone(profile.phone)) errors.phone = phoneFormatHint
    setProfileErrors(errors)
    const firstError = Object.keys(errors)[0]
    if (firstError) {
      event.currentTarget.elements.namedItem(firstError)?.focus()
      return
    }

    save(async () => {
      const { profile: updated } = await accountRequest('', { method: 'PUT', data: profile })
      setProfile(updated)
      setAccount(current => ({ ...current, profile: updated }))
    })
  }
  function savePet(event) {
    event.preventDefault()
    save(async () => {
      const path = pet.id ? '/pets/' + pet.id : '/pets'
      const { pet: updated } = await accountRequest(path, { method: pet.id ? 'PUT' : 'POST', data: pet })
      setAccount(current => ({
        ...current,
        pets: pet.id ? current.pets.map(item => item.id === pet.id ? updated : item) : [...current.pets, updated],
      }))
      setPet(null)
    })
  }
  function removePet(id) {
    save(async () => {
      await accountRequest('/pets/' + id, { method: 'DELETE' })
      setAccount(current => ({ ...current, pets: current.pets.filter(item => item.id !== id) }))
      setPet(current => current?.id === id ? null : current)
      setNotice('Питомец удалён')
    })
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
      <div className="account-title-row">
        <h1>Личный кабинет</h1>
        {user.role === 'admin' && <details className="admin-menu">
          <summary>Управление</summary>
          <div className="admin-links">
            <a href="/admin/orders">Управление заказами</a>
            <a href="/admin/products">Управление товарами</a>
            <a href="/admin/statistics">Статистика</a>
          </div>
        </details>}
      </div>
      <div className="account-columns">
        <aside>
          <div className="account-identity">
            <AccountAvatar key={user.id} userId={user.id} name={account?.profile.firstName || user.firstName} />
            <div>
              <b>{account?.profile.firstName || user.firstName}</b>
              <small>{user.role === 'admin' ? 'Администратор' : 'Покупатель'}</small>
            </div>
          </div>
          {tabs.map(([label, icon], i) => (
            <button key={label} aria-current={tab === i ? 'page' : undefined}
              onClick={() => { setTab(i); setNotice('') }}>
              <span className="account-tab-icon" aria-hidden="true" style={{ '--tab-icon': `url("${icon}")` }} />
              {label}
            </button>
          ))}
          <hr/><a className="exit-account" href="/" onClick={exit}><img src={exitIcon} alt="" />Выйти</a>
          {exitError && <p role="alert">{exitError}</p>}
        </aside>
        {tab === 0 ? account ? <div className="account-content" aria-busy={busy}>
          <section><h2>Личные данные</h2><p className="account-hint">Здесь можно обновить информацию о себе</p>
            <form noValidate onSubmit={saveProfile}>
              <div className="account-fields">{fields.map(([key,label,autoComplete,placeholder]) =>
                <label key={key}>{label}<input name={key} ref={key === 'firstName' ? nameInput : undefined} type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'}
                  autoComplete={autoComplete} required={key === 'firstName' || key === 'email'} disabled={busy} placeholder={placeholder} value={profile[key]}
                  aria-invalid={profileErrors[key] ? true : undefined}
                  aria-describedby={profileErrors[key] ? `account-${key}-error` : undefined}
                  onChange={e => {
                    setProfile({...profile, [key]:e.target.value})
                    if (profileErrors[key]) setProfileErrors(current => ({ ...current, [key]: '' }))
                    setNotice('')
                  }} />
                  {profileErrors[key] && <span id={`account-${key}-error`} className="account-field-error" role="alert">{profileErrors[key]}</span>}
                </label>)}</div>
              <div className="account-edit"><button type="button" disabled={busy} onClick={() => nameInput.current.focus()}>Изменить</button></div>
              <button className="account-save" disabled={busy}>Сохранить изменения</button>
            </form>
          </section>
          <section className="account-pets"><h2>Мои питомцы</h2>
            {account.pets.map(item => <div className="account-pet" key={item.id}>
              <img src={paw} alt="" /><div><b>{item.name}</b><small>{[item.species, formatPetAge(item.age)].filter(Boolean).join(' — ')}</small></div>
              <div className="pet-row-actions">
                <button type="button" className="pet-edit" disabled={busy} onClick={() => {setPet({...item});setNotice('');setError('')}}>Изменить</button>
                <button type="button" className="pet-delete" aria-label={`Удалить питомца «${item.name}»`}
                  title={`Удалить питомца «${item.name}»`} disabled={busy} onClick={() => removePet(item.id)}>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7" />
                  </svg>
                </button>
              </div>
            </div>)}
            {pet ? <form className="pet-editor" onSubmit={savePet}>
              {Object.entries({name:'Кличка', species:'Вид питомца', age:'Возраст'}).map(([key,label]) =>
                <label key={key}>{label}<input autoFocus={key === 'name'} required={key !== 'age'} disabled={busy}
                  inputMode={key === 'age' ? 'decimal' : undefined} value={pet[key]} onChange={e => setPet({...pet,[key]:e.target.value})} /></label>)}
              <div className="pet-editor-actions">
                <button className="account-save" disabled={busy}>Сохранить питомца</button>
                <button type="button" disabled={busy} onClick={() => {setPet(null);setError('')}}>Отмена</button>
                {pet.id && <button type="button" className="pet-remove" disabled={busy} onClick={() => removePet(pet.id)}>Удалить питомца</button>}
              </div>
            </form> : <button className="pet-add" disabled={busy} onClick={() => {setPet({name:'',species:'',age:''});setNotice('');setError('')}}>Добавить питомца +</button>}
          </section>
          {error ? <p className="account-status" role="alert">{error}</p> : <p className="account-status" role="status">{notice}</p>}
        </div> : <section className="account-content">
          {loadError ? <p role="alert">{loadError}</p> : <p role="status">Загружаем личные данные…</p>}
        </section> : <AccountOrders key={tab} helpOnly={tab === 2} />}
      </div>
    </main><Footer />
  </div>
}
