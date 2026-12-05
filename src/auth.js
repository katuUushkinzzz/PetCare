// Local sign-in for the prototype. Server-side accounts will replace this store.
const sessionKey = 'petcare.auth.session'
const accountKey = email => 'petcare.auth.user:' + email
const normalizeEmail = email => email.trim().toLowerCase()

export function getSession() {
  const email = sessionStorage.getItem(sessionKey) ?? localStorage.getItem(sessionKey)
  return email ? JSON.parse(localStorage.getItem(accountKey(email)) || 'null')?.profile ?? null : null
}

export function signOut() {
  sessionStorage.removeItem(sessionKey)
  localStorage.removeItem(sessionKey)
}

async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const hash = await crypto.subtle.deriveBits({
    name: 'PBKDF2', salt: Uint8Array.from(salt), iterations: 600000, hash: 'SHA-256',
  }, key, 256)
  return Array.from(new Uint8Array(hash)).join(',')
}

export async function register({ firstName, email, password }) {
  email = normalizeEmail(email)
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)))
  const hash = await passwordHash(password, salt)
  if (localStorage.getItem(accountKey(email))) throw new Error('Аккаунт с такой почтой уже есть')
  localStorage.setItem(accountKey(email), JSON.stringify({ profile: { firstName, email }, salt, hash }))
  signOut()
  sessionStorage.setItem(sessionKey, email)
}

export async function signIn({ email, password, remember }) {
  email = normalizeEmail(email)
  const account = JSON.parse(localStorage.getItem(accountKey(email)) || 'null')
  if (!account || await passwordHash(password, account.salt) !== account.hash) {
    throw new Error('Неверная почта или пароль')
  }
  signOut()
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(sessionKey, email)
}
