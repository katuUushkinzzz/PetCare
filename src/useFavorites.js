import { useSyncExternalStore } from 'react'

const key = 'petcare.favorites'
const changed = 'petcare:favorites-changed'
function subscribe(refresh) {
  window.addEventListener('storage', refresh)
  window.addEventListener(changed, refresh)
  return () => {
    window.removeEventListener('storage', refresh)
    window.removeEventListener(changed, refresh)
  }
}
function snapshot() {
  return localStorage.getItem(key) || '[]'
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
  const favorites = readIds(useSyncExternalStore(subscribe, snapshot))
  function toggleFavorite(id) {
    const ids = readIds(snapshot())
    const next = ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]
    localStorage.setItem(key, JSON.stringify(next))
    window.dispatchEvent(new Event(changed))
  }
  return { favorites, toggleFavorite }
}
