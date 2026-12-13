export function notify(message) {
  window.dispatchEvent(new CustomEvent('petcare:success', { detail: message }))
}
