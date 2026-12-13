import { useEffect, useSyncExternalStore } from 'react'
import { getSession } from './auth'
import { notify } from './notify'
import { parseProductId } from './productById'

const key = 'petcare.favorites'
const changed = 'petcare:favorites-changed'
let accountFavorites = { ids: [], error: '', loaded: false }
let loading
const pending = new Set()
function subscribe(refresh) {
  window.addEventListener('storage', refresh)
  window.addEventListener(changed, refresh)
  return () => {
    window.removeEventListener('storage', refresh)
    window.removeEventListener(changed, refresh)
  }
}
function guestSnapshot() {
  return localStorage.getItem(key) || '[]'
}
function accountSnapshot() {
  return accountFavorites
}

function updateAccountFavorites(next) {
  accountFavorites = { ...accountFavorites, ...next }
  window.dispatchEvent(new Event(changed))
}

async function request(path = '', method = 'GET') {
  const response = await fetch('/api/favorites' + path, method === 'GET' ? {} : {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error ?? 'Не удалось обновить избранное')
  return result
}

function loadAccountFavorites() {
  if (accountFavorites.loaded) return Promise.resolve(true)
  loading ??= request().then(({ favorites }) => {
    updateAccountFavorites({ ids: favorites.map(parseProductId), error: '', loaded: true })
    return true
  }).catch(() => {
    updateAccountFavorites({ error: 'Не удалось загрузить избранное. Попробуйте ещё раз' })
    return false
  }).finally(() => { loading = undefined })
  return loading
}

async function toggleAccountFavorite(id) {
  if (pending.has(id)) return
  pending.add(id)
  try {
    if (!await loadAccountFavorites()) return
    updateAccountFavorites({ error: '' })
    const method = accountFavorites.ids.includes(id) ? 'DELETE' : 'PUT'
    const { favorite } = await request('/' + encodeURIComponent(id), method)
    const ids = accountFavorites.ids.filter(item => item !== id)
    updateAccountFavorites({ ids: favorite ? [...ids, id] : ids })
    notify(favorite ? 'Добавлено в избранное' : 'Удалено из избранного')
  } catch (error) {
    updateAccountFavorites({ error: error instanceof SyntaxError ? 'Не удалось обновить избранное' : error.message })
  } finally {
    pending.delete(id)
  }
}

function readIds(value) {
  try {
    const ids = JSON.parse(value)
    return Array.isArray(ids) ? ids : []
  } catch {
    return []
  }
}
export default function useFavorites() {
  const signedIn = Boolean(getSession())
  const state = useSyncExternalStore(subscribe, signedIn ? accountSnapshot : guestSnapshot)
  const favorites = signedIn ? state.ids : readIds(state)
  useEffect(() => {
    if (signedIn) loadAccountFavorites()
  }, [signedIn])

  function toggleFavorite(id) {
    if (signedIn) return toggleAccountFavorite(id)
    const ids = readIds(guestSnapshot())
    const next = ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]
    localStorage.setItem(key, JSON.stringify(next))
    notify(next.includes(id) ? 'Добавлено в избранное' : 'Удалено из избранного')
    window.dispatchEvent(new Event(changed))
  }
  return { favorites, toggleFavorite, error: signedIn ? state.error : '' }
}
