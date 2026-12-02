import { useSyncExternalStore } from 'react'

const key = 'petcare.cart'
function quantities() {
  try { return JSON.parse(localStorage.getItem(key)) || {} }
  catch { return {} }
}
export function changeQuantity(id, change) {
  const cart = quantities()
  const next = (cart[id] || 0) + change
  if (next > 0) cart[id] = next
  else delete cart[id]
  localStorage.setItem(key, JSON.stringify(cart))
  window.dispatchEvent(new Event(key))
}
export function addToCart(id) {
  changeQuantity(id, 1)
}
function subscribe(refresh) {
  window.addEventListener(key, refresh)
  window.addEventListener('storage', refresh)
  return () => {
    window.removeEventListener(key, refresh)
    window.removeEventListener('storage', refresh)
  }
}
export function useCartCount() {
  return useSyncExternalStore(subscribe, () => Object.values(quantities()).reduce((sum, n) => sum + n, 0))
}

export function useCart() {
  return JSON.parse(useSyncExternalStore(subscribe, () => JSON.stringify(quantities())))
}
