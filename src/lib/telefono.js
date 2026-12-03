// Normaliza teléfonos de México al formato que usa WhatsApp: 52 + 10 dígitos.
export function normalizarTelefono(valor) {
  const d = String(valor ?? '').replace(/\D/g, '')
  if (!d) return ''
  if (d.length === 10) return `52${d}`
  if (d.length === 13 && d.startsWith('521')) return `52${d.slice(3)}`
  return d
}

export const telefonoValido = (t) => !t || /^52\d{10}$/.test(t)

export function formatearTelefono(t) {
  if (!t) return '—'
  if (/^52\d{10}$/.test(t)) return `${t.slice(2, 5)} ${t.slice(5, 8)} ${t.slice(8)}`
  return t
}
