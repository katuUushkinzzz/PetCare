import { useEffect, useRef, useState } from 'react'
import { register, signIn } from './auth'
import './AuthDialog.css'

export default function AuthDialog({ onDismiss }) {
  const dialog = useRef(null)
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const creating = mode === 'register'
  const recovering = mode === 'recovery'

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  function changeMode(next) {
    setError('')
    setMode(next)
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    const password = data.get('password')
    const firstName = data.get('firstName')?.trim()
    if (creating && (!firstName || password !== data.get('confirmation'))) {
      setError(!firstName ? 'Введите имя' : 'Пароли не совпадают')
      return
    }

    setBusy(true)
    setError('')
    try {
      if (creating) await register({ firstName, email, password })
      else await signIn({ email, password, remember: data.has('remember') })
      location.assign(/^\/account\/?$/.test(location.pathname) ? '/account' + location.search : '/account')
    } catch (issue) {
      setError(issue instanceof DOMException ? 'Не удалось сохранить данные в браузере' : issue.message)
      setBusy(false)
    }
  }

  return (
    <dialog ref={dialog} className={`auth-dialog auth-dialog--${mode}`} aria-labelledby="auth-title"
      onCancel={event => { event.preventDefault(); if (!busy) onDismiss() }}
      onClick={event => { if (!busy && event.target === event.currentTarget) onDismiss() }}>
      <div className="auth-panel">
        {mode !== 'login' && <button className="auth-back" type="button" aria-label="Назад ко входу" disabled={busy} onClick={() => changeMode('login')}>←</button>}
        <button className="auth-close" type="button" aria-label="Закрыть" disabled={busy} onClick={onDismiss}>×</button>
        <h2 id="auth-title">{creating ? 'Создать аккаунт' : recovering ? 'Восстановление пароля' : 'ВХОД'}</h2>
        {recovering ? (
          <p className="auth-recovery">Восстановление по почте станет доступно после подключения сервера.</p>
        ) : (
          <form key={mode} className="auth-form" onSubmit={submit}>
            {creating && <label>Имя<input name="firstName" placeholder="Введите имя" autoComplete="given-name" maxLength={100} required autoFocus /></label>}
            <label>{creating && 'Электронная почта'}
              <input type="email" name="email" aria-label="Электронная почта" placeholder={creating ? 'Введите почту' : 'Почта'}
                autoComplete="email" required autoFocus={!creating} value={email} onChange={event => setEmail(event.target.value)} />
            </label>
            <label>{creating && 'Пароль'}
              <input type="password" name="password" aria-label="Пароль" placeholder={creating ? 'Придумайте пароль' : 'Пароль'}
                autoComplete={creating ? 'new-password' : 'current-password'} minLength={creating ? 8 : undefined} required />
            </label>
            {creating ? (
              <label>Повторите пароль<input type="password" name="confirmation" placeholder="Введите пароль еще раз" autoComplete="new-password" required /></label>
            ) : (
              <div className="auth-options">
                <label><input type="checkbox" name="remember" /> Запомнить меня</label>
                <button type="button" disabled={busy} onClick={() => changeMode('recovery')}>Забыли пароль?</button>
              </div>
            )}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button type="submit" className="auth-submit" disabled={busy}>{creating ? 'Зарегистрироваться' : 'Войти'}</button>
          </form>
        )}
        {mode === 'login' && <p className="auth-switch">Еще нет аккаунта? <button type="button" disabled={busy} onClick={() => changeMode('register')}>Зарегистрироваться</button></p>}
      </div>
    </dialog>
  )
}
