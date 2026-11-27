export function formatPhone(value = '') {
  const digits = String(value).replace(/\D/g, '').slice(0, 11)

  if (digits.length <= 2) return digits ? `(${digits}` : ''
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`

  const prefixLength = digits.length === 11 ? 7 : 6
  return `(${digits.slice(0, 2)}) ${digits.slice(2, prefixLength)}-${digits.slice(prefixLength)}`
}

export function formatPhoneInput(event) {
  event.currentTarget.value = formatPhone(event.currentTarget.value)
}
