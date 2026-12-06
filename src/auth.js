let currentUser = null

async function authRequest(path, data) {
  const options = data === undefined ? {} : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }
  let response
  let result
  try {
    response = await fetch('/api/auth/' + path, { ...options, signal: AbortSignal.timeout(10_000) })
    result = await response.json()
  } catch {
    throw new Error('Сервис аккаунтов недоступен. Попробуйте ещё раз')
  }
  if (!response.ok) throw new Error(result.error ?? 'Не удалось выполнить запрос')
  currentUser = result.user
  return currentUser
}

export function getSession() {
  return currentUser
}

export async function loadSession() {
  try { await authRequest('session') }
  catch { currentUser = null }
}

export function signOut() {
  return authRequest('logout', {})
}

export function register(data) {
  return authRequest('register', data)
}

export function signIn(data) {
  return authRequest('login', data)
}
