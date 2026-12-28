import { request } from './backend.js'

const TIMEOUT = 120000 // long periods need many Breeze requests

// "2026-12-28T09:15:00" is Indian time. Reading it as UTC gives the IST seconds
// that the chart uses (see chartHelpers.js).
const toBar = ({ datetime, open, high, low, close, volume }) => ({
  time: Date.parse(`${datetime}Z`) / 1000,
  open,
  high,
  low,
  close,
  volume: volume ?? 0,
})

// Candles for the last `days` trading days, oldest first.
// interval: 1minute, 5minute, 30minute or 1day.
export async function fetchHistory(symbol, interval, days) {
  const query = new URLSearchParams({ symbol, period: `${days}days`, interval })
  try {
    const { candles } = await request(`/history?${query}`, { timeout: TIMEOUT })
    return candles.map(toBar)
  } catch (failure) {
    if (failure.status === 503) {
      failure.message =
        'Breeze session is missing or expired. Select Session ID at the top right and save a new one.'
    }
    throw failure
  }
}
