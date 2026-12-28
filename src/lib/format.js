export const round = (value) => Math.round(value * 100) / 100

const number = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const whole = new Intl.NumberFormat('en-IN')

export const formatPrice = (value) => number.format(value)
export const formatMoney = (value) =>
  `${value < 0 ? '−' : ''}₹${number.format(Math.abs(value))}`
export const formatQuantity = (value) => whole.format(value)
export const formatTime = (ms) =>
  new Date(ms).toLocaleTimeString('en-IN', { hour12: false })

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

// Calendar days, so something from yesterday evening is 1 day ago.
export function getDaysSince(iso, now = new Date()) {
  const midnight = (date) => new Date(date).setHours(0, 0, 0, 0)
  return Math.round((midnight(now) - midnight(iso)) / 86400000)
}

const sign = (value) => (value > 0 ? '+' : value < 0 ? '−' : '')

export const formatChange = (value) =>
  `${sign(value)}${number.format(Math.abs(value))}`
export const formatPercent = (value) =>
  `${sign(value)}${Math.abs(value).toFixed(2)}%`

export const changeColor = (value) =>
  value > 0 ? 'text-up' : value < 0 ? 'text-down' : 'text-neutral-400'

const compact = new Intl.NumberFormat('en-IN', {
  notation: 'compact',
  maximumFractionDigits: 2,
})
export const formatCompact = (value) => compact.format(value)
