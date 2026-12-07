export const phoneFormatHint = 'Введите номер в формате +7 900 123-45-67'
export const emailFormatHint = 'Проверьте адрес почты, например name@example.com'

export function normalizePhone(value) {
  const phone = value.trim()
  if (!/^\+?[\d\s()-]+$/.test(phone) || phone.length > 40) return null
  if (/[()]/.test(phone) && !/^[^()]*\(\d{3}\)[^()]*$/.test(phone)) return null

  const digits = phone.replace(/\D/g, '')
  if (phone.startsWith('+')) return /^7[1-9]\d{9}$/.test(digits) ? '+' + digits : null
  if (/^[1-9]\d{9}$/.test(digits)) return '+7' + digits
  if (/^[78][1-9]\d{9}$/.test(digits)) return '+7' + digits.slice(1)
  return null
}

export function isValidEmail(value) {
  const email = value.trim()
  if (email.length > 254) return false

  const [local, domain, extra] = email.split('@')
  if (!domain || extra !== undefined || !local || local.length > 64) return false
  if (!/^[\p{L}\p{N}!#$%&'*+/=?^_`{|}~.-]+$/u.test(local) ||
      local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false

  const labels = domain.split('.')
  return labels.length >= 2 && labels.every(label =>
    /^[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?$/u.test(label),
  ) && /\p{L}/u.test(labels.at(-1))
}
