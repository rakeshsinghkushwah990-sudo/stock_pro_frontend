// Bar times are seconds since 1970 in exchange local time (IST), because the
// chart library draws every time as if it were UTC.
const IST_OFFSET = 19800
const DAY = 86400
const SESSION_START = 9 * 60 + 15 // 09:15 in minutes
const SESSION_END = 15 * 60 + 32 // 15:30, plus time for the last candle

export const INTERVALS = [
  { value: '1m', name: '1 minute', minutes: 1 },
  { value: '3m', name: '3 minutes', minutes: 3 },
  { value: '5m', name: '5 minutes', minutes: 5 },
  { value: '10m', name: '10 minutes', minutes: 10 },
  { value: '15m', name: '15 minutes', minutes: 15 },
  { value: '30m', name: '30 minutes', minutes: 30 },
  { value: '1H', name: '1 hour', minutes: 60 },
  { value: '2H', name: '2 hours', minutes: 120 },
  { value: '4H', name: '4 hours', minutes: 240 },
  { value: '1D', name: '1 day' },
  { value: '1W', name: '1 week' },
  { value: '1M', name: '1 month' },
]

export const RANGES = [
  { value: '3M', label: '3M', months: 3 },
  { value: '6M', label: '6M', months: 6 },
  { value: '1Y', label: '1Y', months: 12 },
  { value: '5Y', label: '5Y', months: 60 },
  { value: 'ALL', label: 'All' },
]

export const CHART_TYPES = [
  { value: 'candlestick', label: 'Candlestick' },
  { value: 'line', label: 'Line' },
  { value: 'area', label: 'Area' },
  { value: 'bar', label: 'Bar' },
  { value: 'heikinAshi', label: 'Heikin Ashi' },
]

const minutesByInterval = Object.fromEntries(
  INTERVALS.map(({ value, minutes }) => [value, minutes]),
)

export const isIntraday = (interval) => Boolean(minutesByInterval[interval])
export const startOfDay = (time) => Math.floor(time / DAY) * DAY

export const now = () => Math.floor(Date.now() / 1000) + IST_OFFSET

// When prices last changed: now, or the end of the latest session. Market
// holidays aren't known here, so they count as normal days.
function getLastChange(time) {
  let day = startOfDay(time)
  const minute = (time - day) / 60
  if (minute < SESSION_START) day -= DAY
  const isWeekend = () => [0, 6].includes(new Date(day * 1000).getUTCDay())
  while (isWeekend()) day -= DAY
  return Math.min(time, day + SESSION_END * 60)
}

export function isMarketOpen() {
  const time = now()
  return getLastChange(time) === time
}

// Whether prices loaded at `updatedAt` may have changed since.
export const isOutdated = (updatedAt, maxAge = 10) =>
  getLastChange(now()) > updatedAt + maxAge

// The start time of the candle that `time` belongs to.
export function getBucket(time, interval) {
  const day = startOfDay(time)
  const minutes = minutesByInterval[interval]
  if (minutes) {
    const minute = Math.floor((time - day) / 60)
    const start =
      Math.floor((minute - SESSION_START) / minutes) * minutes + SESSION_START
    return day + Math.max(0, start) * 60
  }
  if (interval === '1W') {
    const dayNumber = day / DAY // 1 January 1970 was a Thursday
    return (Math.floor((dayNumber + 3) / 7) * 7 - 3) * DAY
  }
  if (interval === '1M') {
    const date = new Date(day * 1000)
    return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1) / 1000
  }
  return day
}

export function aggregate(bars, interval) {
  const result = []
  for (const bar of bars) {
    const time = getBucket(bar.time, interval)
    const last = result[result.length - 1]
    if (last?.time === time) {
      last.high = Math.max(last.high, bar.high)
      last.low = Math.min(last.low, bar.low)
      last.close = bar.close
      last.volume += bar.volume
    } else {
      result.push({ ...bar, time })
    }
  }
  return result
}

export function toHeikinAshi(bars) {
  let previous = null
  return bars.map((bar) => {
    const close = (bar.open + bar.high + bar.low + bar.close) / 4
    const open = previous
      ? (previous.open + previous.close) / 2
      : (bar.open + bar.close) / 2
    previous = {
      time: bar.time,
      open,
      high: Math.max(bar.high, open, close),
      low: Math.min(bar.low, open, close),
      close,
    }
    return previous
  })
}

// The time a range such as 3M begins, or null for the full history.
export function getRangeStart(bars, range) {
  const months = RANGES.find(({ value }) => value === range)?.months
  if (!months || bars.length === 0) return null
  const date = new Date(bars[bars.length - 1].time * 1000)
  return (
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth() - months,
      date.getUTCDate(),
    ) / 1000
  )
}

export const formatBarDate = (time) =>
  new Date(time * 1000).toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
