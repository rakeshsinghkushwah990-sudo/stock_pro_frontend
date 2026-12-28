import { round } from '../lib/format.js'
import { fetchHistory } from './historyService.js'

const API_URL = 'https://stock-pro-25tk.onrender.com/api'
const TIMEOUT = 90000 // the server can take about a minute to wake up
const TICK_SIZE = 0.05

// Returns [{ symbol, name, sector }].
export async function fetchStocks() {
  const response = await fetch(`${API_URL}/stocks`, {
    signal: AbortSignal.timeout(TIMEOUT),
  })
  if (!response.ok) throw new Error(`Stock list failed (${response.status}).`)
  return response.json()
}

// The API has no search endpoint, so this searches the loaded list.
export function searchStocks(stocks, query) {
  const text = query.trim().toLowerCase()
  if (!text) return stocks
  return stocks.filter(
    ({ symbol, name }) =>
      symbol.toLowerCase().includes(text) || name.toLowerCase().includes(text),
  )
}

// The latest price and day's figures, from the last two daily candles.
export async function fetchStockPrice(symbol) {
  const bars = await fetchHistory(symbol, '1day', 2)
  const today = bars[bars.length - 1]
  if (!today) throw new Error(`No prices found for ${symbol}.`)
  const previousClose = bars[bars.length - 2]?.close ?? today.open
  const change = round(today.close - previousClose)
  return {
    last: today.close,
    open: today.open,
    high: today.high,
    low: today.low,
    volume: today.volume,
    previousClose,
    change,
    changePercent: (change / previousClose) * 100,
    // The API has no bid and ask, so paper trading assumes the closest prices.
    bid: round(today.close - TICK_SIZE),
    ask: round(today.close + TICK_SIZE),
  }
}

function hash(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  }
  return h >>> 0
}

// SIMULATED. The API has no order book, so the quantities are made up.
export function getOrderBook(symbol, quote, levels = 5) {
  const side = (start, direction) =>
    Array.from({ length: levels }, (_, i) => {
      const price = round(start + direction * i * TICK_SIZE)
      return {
        price,
        quantity: 10 + (hash(`${symbol}:${price}:${quote.last}`) % 490),
      }
    }).filter((level) => level.price > 0)
  return { bids: side(quote.bid, -1), asks: side(quote.ask, 1) }
}
