import { useEffect, useSyncExternalStore } from 'react'
import { getSession } from './auth'
import { notify } from './notify'

const key = 'petcare.cart'
let accountCart = { items: {}, loaded: false, error: '' }
let loading
let updates = Promise.resolve()

function readLocal(storageKey) {
  try { return JSON.parse(localStorage.getItem(storageKey)) || {} }
  catch { return {} }
}

function changeLocal(storageKey, id, change) {
  const items = readLocal(storageKey)
  const quantity = (items[id] || 0) + change
  if (quantity > 0) items[id] = quantity
  else delete items[id]
  localStorage.setItem(storageKey, JSON.stringify(items))
  window.dispatchEvent(new Event(key))
}

function updateAccount(next) {
  accountCart = { ...accountCart, ...next }
  window.dispatchEvent(new Event(key))
}

async function request(path = '', data) {
  const response = await fetch('/api/cart' + path, data === undefined ? {} : {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error ?? 'Не удалось обновить корзину')
  return result
}

function loadAccountCart() {
  if (accountCart.loaded) return Promise.resolve(true)
  loading ??= request().then(({ items }) => {
    updateAccount({ items: Object.fromEntries(items.map(({ sku, quantity }) => [sku, quantity])), loaded: true, error: '' })
    return true
  }).catch(() => {
    updateAccount({ error: 'Не удалось загрузить корзину. Попробуйте ещё раз' })
    return false
  }).finally(() => { loading = undefined })
  return loading
}

export function changeQuantity(id, change) {
  if (!change) return Promise.resolve(false)
  if (!getSession()) {
    changeLocal(key, id, change)
    return Promise.resolve(true)
  }
  return updateQuantity('/items/' + encodeURIComponent(id), { change })
}

function updateQuantity(path, data) {
  updates = updates.then(async () => {
    if (!await loadAccountCart()) return false
    try {
      const { sku, quantity } = await request(path, data)
      const items = { ...accountCart.items }
      if (quantity > 0) items[sku] = quantity
      else delete items[sku]
      updateAccount({ items, error: '' })
      return true
    } catch (error) {
      updateAccount({ error: error instanceof SyntaxError ? 'Не удалось обновить корзину' : error.message })
      return false
    }
  })
  return updates
}

export function removeFromCart(id) {
  if (getSession()) return updateQuantity('/items/' + encodeURIComponent(id), { remove: true })
  return changeQuantity(id, -(readLocal(key)[id] || 0))
}

export async function changeHelpQuantity(need, change) {
  if (!change) return
  if (!getSession()) {
    changeLocal(key, need.id, change)
  } else if (need.needId) {
    if (!await updateQuantity('/needs/' + need.needId, { change })) return
  } else {
    updateAccount({ error: 'Дождитесь загрузки потребностей приютов и попробуйте ещё раз' })
    return
  }
  if (change > 0) notify(`Добавлено для приюта: ${change} уп.`)
}

export async function addToCart(id) {
  const added = await changeQuantity(id, 1)
  if (added) notify('Товар добавлен в корзину')
  return added
}

export function refreshCart() {
  updates = updates.then(() => {
    updateAccount({ loaded: false })
    return loadAccountCart()
  })
  return updates
}

function subscribe(refresh) {
  window.addEventListener(key, refresh)
  window.addEventListener('storage', refresh)
  return () => {
    window.removeEventListener(key, refresh)
    window.removeEventListener('storage', refresh)
  }
}

function cartSnapshot() {
  const user = getSession()
  return JSON.stringify(user
    ? { items: accountCart.items, error: accountCart.error }
    : { items: readLocal(key), error: '' })
}

function useCartState() {
  const signedIn = Boolean(getSession())
  const state = useSyncExternalStore(subscribe, cartSnapshot)
  useEffect(() => {
    if (signedIn) loadAccountCart()
  }, [signedIn])
  return JSON.parse(state)
}

export function useCartSummary() {
  const { items, error } = useCartState()
  return { count: Object.values(items).reduce((sum, quantity) => sum + quantity, 0), error }
}

export function useCart() {
  return useCartState().items
}
