import { useEffect, useState } from 'react'
import { fetchCandles } from '../services/chartService'
import { isOutdated, now } from '../utils/chartHelpers'

const UPDATE_EVERY = 15 // seconds, while the market is open
const EMPTY = []

// Loads candles and keeps the latest ones up to date. While another timeframe
// loads, the previous candles are still returned, so check `status`.
export function useChartData(symbol, interval, sessionCount) {
  const [attempt, setAttempt] = useState(0)
  const [data, setData] = useState({ key: null, bars: EMPTY, revision: 0 })
  const key = symbol && [symbol, interval, sessionCount, attempt].join(':')

  useEffect(() => {
    if (!key) return
    let active = true
    let loading = false
    let updatedAt = 0

    async function load() {
      if (loading) return
      loading = true
      updatedAt = now()
      try {
        const bars = await fetchCandles(symbol, interval)
        if (bars.length === 0) throw new Error(`No candles found for ${symbol}.`)
        if (!active) return
        setData(({ revision }) => ({
          key,
          symbol,
          bars,
          revision: revision + 1,
          error: null,
        }))
      } catch (failure) {
        if (!active) return
        // After a failed update, the candles already shown stay.
        setData((current) =>
          current.key === key
            ? { ...current, error: failure.message }
            : { ...current, key, symbol, bars: EMPTY, error: failure.message },
        )
      } finally {
        loading = false
      }
    }

    load()
    const timer = setInterval(() => {
      if (isOutdated(updatedAt, UPDATE_EVERY - 1)) load()
    }, UPDATE_EVERY * 1000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [key, symbol, interval])

  const bars = data.symbol === symbol ? data.bars : EMPTY
  let status = 'loading'
  if (key && data.key === key) status = bars.length > 0 ? 'ready' : 'error'
  return {
    bars,
    dataKey: `${data.key}:${data.revision}`,
    viewKey: data.key,
    status,
    error: data.key === key ? data.error : null,
    retry: () => setAttempt((n) => n + 1),
  }
}
