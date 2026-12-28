import {
  aggregate,
  isOutdated,
  now,
  startOfDay,
} from '../utils/chartHelpers.js'
import { fetchHistory } from './historyService.js'

// The API has four candle lengths. The others are built from these. `days` is
// how much to ask for; if the API refuses, `fallbackDays` is used instead.
const SOURCES = {
  '1m': { interval: '1minute', days: 10 },
  '5m': { interval: '5minute', days: 100 },
  '30m': { interval: '30minute', days: 250 },
  '1D': { interval: '1day', days: 1250, fallbackDays: 250 }, // 5 years, 1 year
}
const SOURCE_FOR = {
  '1m': '1m',
  '3m': '1m',
  '5m': '5m',
  '10m': '5m',
  '15m': '5m',
  '30m': '30m',
  '1H': '30m',
  '2H': '30m',
  '4H': '30m',
  '1D': '1D',
  '1W': '1D',
  '1M': '1D',
}

const CACHE_SIZE = 40
const cache = new Map() // "TCS:1D" -> { bars, updatedAt }
const pending = new Map() // "TCS:1D" -> promise, so nothing loads twice at once

async function fetchAll(symbol, { interval, days, fallbackDays }) {
  try {
    return await fetchHistory(symbol, interval, days)
  } catch (failure) {
    if (failure.status !== 422 || !fallbackDays) throw failure
    return fetchHistory(symbol, interval, fallbackDays)
  }
}

// Replaces the latest day, which is one quick request instead of many.
async function updateLatestDay(symbol, source, bars) {
  const minutes = await fetchHistory(symbol, '1minute', 1)
  if (minutes.length === 0) return bars
  const day = startOfDay(minutes[0].time)
  return [
    ...bars.filter(({ time }) => time < day),
    ...aggregate(minutes, source),
  ]
}

async function load(symbol, source, saved) {
  const updatedAt = now()
  // Older than today could mean that a whole day is missing.
  const reuse =
    saved?.bars.length && startOfDay(saved.updatedAt) === startOfDay(updatedAt)
  const bars = reuse
    ? await updateLatestDay(symbol, source, saved.bars)
    : await fetchAll(symbol, SOURCES[source])
  return { bars, updatedAt }
}

async function getSourceBars(symbol, source) {
  const key = `${symbol}:${source}`
  const saved = cache.get(key)
  if (saved && !isOutdated(saved.updatedAt)) return saved.bars

  if (!pending.has(key)) {
    const task = load(symbol, source, saved)
      .then((entry) => {
        cache.delete(key)
        cache.set(key, entry)
        if (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value)
        return entry.bars
      })
      .finally(() => pending.delete(key))
    pending.set(key, task)
  }
  return pending.get(key)
}

// Returns [{ time, open, high, low, close, volume }], oldest first. Calling it
// again is cheap: it only asks the API for prices that may have changed.
export async function fetchCandles(symbol, interval) {
  return aggregate(await getSourceBars(symbol, SOURCE_FOR[interval]), interval)
}
