import { useEffect, useId, useRef, useState } from 'react'
import { register, signIn } from './auth'
import backIcon from './assets/auth-back.svg'
import loginCloseIcon from './assets/auth-login-close.svg'
import registerCloseIcon from './assets/auth-register-close.svg'
import './AuthDialog.css'

const passwordMismatchMessage = 'Пароли не совпадают'

function PasswordField({ label, visibilityLabel = 'пароль', showLabel = true, ...inputProps }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const [hint, setHint] = useState('')

  function validate(input) {
    if (!input.value) {
      setHint(input.name === 'confirmation' ? 'Повторите пароль' : 'Введите пароль')
    } else {
      setHint(input.value.length < input.minLength ? 'Минимум 8 символов' : '')
    }
  }

  return (
    <div className="auth-password-field">
      {showLabel && <label htmlFor={id}>{label}</label>}
      <div className="auth-password-control">
        <input {...inputProps} id={id} type={visible ? 'text' : 'password'}
          aria-label={showLabel ? undefined : label} maxLength={128} required
          aria-invalid={hint ? true : undefined} aria-describedby={hint ? id + '-error' : undefined}
          onInvalid={event => {
            event.preventDefault()
            validate(event.currentTarget)
            if (event.currentTarget.form.querySelector('input:invalid') === event.currentTarget) {
              event.currentTarget.focus()
            }
          }}
          onChange={event => { if (hint) validate(event.currentTarget) }} />
        <button type="button" className="auth-password-toggle" aria-controls={id}
          aria-label={(visible ? 'Скрыть ' : 'Показать ') + visibilityLabel}
          onClick={() => setVisible(value => !value)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
            <circle cx="12" cy="12" r="2.5" />
            {visible && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </div>
      {hint && <span id={id + '-error'} className="auth-field-error" role="alert">{hint}</span>}
    </div>
  )
}

export default function AuthDialog({ onDismiss, fromCart = false }) {
  const dialog = useRef(null)
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [nameError, setNameError] = useState(false)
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
    setNameError(false)
    setError('')
    setEmailError('')
    setMode(next)
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    const password = data.get('password')
    const firstName = data.get('firstName')?.trim()
    if (creating && (!firstName || password !== data.get('confirmation'))) {
      setError(!firstName ? 'Введите имя' : passwordMismatchMessage)
      return
    }

    setBusy(true)
    setError('')
    try {
      if (creating) await register({ firstName, email, password })
      else await signIn({ email, password, remember: data.has('remember') })
      if (fromCart) location.reload()
      else location.assign(/^\/account\/?$/.test(location.pathname) ? '/account' + location.search : '/account')
    } catch (issue) {
      setError(issue.message)
      setBusy(false)
    }
  }

  return (
    <dialog ref={dialog} className={`auth-dialog auth-dialog--${mode}`} aria-labelledby="auth-title"
      onCancel={event => {
        event.preventDefault()
        if (!creating && !busy) onDismiss()
      }}
      onClick={event => {
        if (!creating && !busy && event.target === event.currentTarget) onDismiss()
      }}>
      <div className="auth-panel">
        {mode !== 'login' && (
          <button className="auth-back" type="button" aria-label="Назад ко входу" disabled={busy} onClick={() => changeMode('login')}>
            <img src={backIcon} width="20" height="20" alt="" />
          </button>
        )}
        <button className="auth-close" type="button" aria-label="Закрыть" disabled={busy} onClick={onDismiss}>
          <img src={creating ? registerCloseIcon : loginCloseIcon} width="20" height="20" alt="" />
        </button>
        <h2 id="auth-title">{creating ? 'Создать аккаунт' : recovering ? 'Восстановление пароля' : 'ВХОД'}</h2>
        {fromCart && !creating && !recovering && <p className="auth-cart-hint">
          Войдите или зарегистрируйтесь, чтобы добавлять товары в корзину.
        </p>}
        {recovering ? (
          <p className="auth-recovery">Восстановление пароля по почте пока недоступно.</p>
        ) : (
          <form key={mode} className="auth-form" onSubmit={submit}>
            {creating && <label>Имя
              <input name="firstName" placeholder="Введите имя" autoComplete="given-name" maxLength={100} required autoFocus
                aria-invalid={nameError || undefined} aria-describedby={nameError ? 'auth-name-error' : undefined}
                onInvalid={event => {
                  event.preventDefault()
                  setNameError(true)
                  event.currentTarget.focus()
                }}
                onChange={() => setNameError(false)} />
              {nameError && <span id="auth-name-error" className="auth-field-error" role="alert">Введите имя</span>}
            </label>}
            <label>{creating && 'Электронная почта'}
              <input type="email" name="email" aria-label="Электронная почта" placeholder={creating ? 'Введите почту' : 'Почта'}
                autoComplete="email" required autoFocus={!creating} value={email}
                aria-invalid={emailError ? true : undefined} aria-describedby={emailError ? 'auth-email-error' : undefined}
                onInvalid={event => {
                  event.preventDefault()
                  setEmailError(event.currentTarget.validity.valueMissing ? 'Введите почту' : 'Проверьте адрес почты, например name@example.com')
                  if (event.currentTarget.form.querySelector('input:invalid') === event.currentTarget) {
                    event.currentTarget.focus()
                  }
                }}
                onChange={event => { setEmail(event.target.value); setEmailError('') }} />
              {emailError && <span id="auth-email-error" className="auth-field-error" role="alert">{emailError}</span>}
            </label>
            <PasswordField label="Пароль" showLabel={creating} name="password"
              placeholder={creating ? 'Придумайте пароль' : 'Пароль'}
              autoComplete={creating ? 'new-password' : 'current-password'} minLength={creating ? 8 : undefined} />
            {creating ? (
              <PasswordField label="Повторите пароль" visibilityLabel="повтор пароля" name="confirmation" placeholder="Введите пароль еще раз"
                autoComplete="new-password" />
            ) : (
              <div className="auth-options">
                <label><input type="checkbox" name="remember" /> Запомнить меня</label>
                <button type="button" disabled={busy} onClick={() => changeMode('recovery')}>Забыли пароль?</button>
              </div>
            )}
            {error && (
              <p className={error === passwordMismatchMessage ? 'auth-field-error' : 'auth-error'} role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="auth-submit" disabled={busy}>{creating ? 'Зарегистрироваться' : 'Войти'}</button>
          </form>
        )}
        {mode === 'login' && <p className="auth-switch">Еще нет аккаунта? <button type="button" disabled={busy} onClick={() => changeMode('register')}>Зарегистрироваться</button></p>}
      </div>
    </dialog>
  )
}
