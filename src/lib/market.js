// Simulated market data. The API only returns symbol, name and sector, so
// prices, volume and depth are generated here. Replace this file when a real
// price feed is available.

const TICK_SIZE = 0.05
const HISTORY_MINUTES = 600

export function round(value) {
  return Math.round(value * 100) / 100
}

function toTick(value) {
  return Math.max(TICK_SIZE, round(Math.round(value / TICK_SIZE) * TICK_SIZE))
}

function hash(text) {
  let h = 2166136261
  for (const char of text) {
    h = Math.imul(h ^ char.charCodeAt(0), 16777619)
  }
  return h >>> 0
}

// Seeded random numbers in [0, 1), so the same seed gives the same prices.
function createRandom(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// One-minute candles leading up to `now` (milliseconds).
export function createHistory(symbol, now) {
  const random = createRandom(hash(symbol))
  const lastMinute = Math.floor(now / 60000) * 60
  let price = toTick(200 + random() * 3800)
  const candles = []

  for (let i = HISTORY_MINUTES - 1; i >= 0; i--) {
    const open = price
    const spread = open * 0.0008
    const close = toTick(open + (random() + random() - 1) * spread * 1.5)
    candles.push({
      time: lastMinute - i * 60,
      open,
      high: toTick(Math.max(open, close) + random() * spread * 0.6),
      low: toTick(Math.min(open, close) - random() * spread * 0.6),
      close,
      volume: Math.round(500 + random() * 4500),
    })
    price = close
  }
  return candles
}

// Applies one price move to the current candle, or starts a new one.
export function advance(candles, symbol, now, seed) {
  const random = createRandom(hash(`${symbol}:${seed}`))
  const last = candles[candles.length - 1]
  const price = toTick(
    last.close + (random() + random() - 1) * last.close * 0.0004,
  )
  const volume = Math.round(random() * 120)
  const time = Math.floor(now / 60000) * 60

  if (time > last.time) {
    const open = last.close
    return [
      ...candles,
      {
        time,
        open,
        high: Math.max(open, price),
        low: Math.min(open, price),
        close: price,
        volume,
      },
    ]
  }
  return [
    ...candles.slice(0, -1),
    {
      ...last,
      high: Math.max(last.high, price),
      low: Math.min(last.low, price),
      close: price,
      volume: last.volume + volume,
    },
  ]
}

export function aggregate(candles, minutes) {
  if (minutes === 1) return candles
  const size = minutes * 60
  const result = []
  for (const candle of candles) {
    const time = Math.floor(candle.time / size) * size
    const bar = result[result.length - 1]
    if (bar?.time === time) {
      bar.high = Math.max(bar.high, candle.high)
      bar.low = Math.min(bar.low, candle.low)
      bar.close = candle.close
      bar.volume += candle.volume
    } else {
      result.push({ ...candle, time })
    }
  }
  return result
}

export function getQuote(candles) {
  const last = candles[candles.length - 1].close
  const open = candles[0].open
  const change = round(last - open)
  return {
    last,
    open,
    high: candles.reduce((max, c) => Math.max(max, c.high), -Infinity),
    low: candles.reduce((min, c) => Math.min(min, c.low), Infinity),
    change,
    changePercent: (change / open) * 100,
    bid: toTick(last - TICK_SIZE),
    ask: round(last + TICK_SIZE),
  }
}

export function getDepth(symbol, quote, levels = 7) {
  const side = (start, direction) => {
    let total = 0
    return Array.from({ length: levels }, (_, i) => {
      const price = round(start + direction * i * TICK_SIZE)
      const quantity = 10 + (hash(`${symbol}:${price}:${quote.last}`) % 490)
      total += quantity
      return { price, quantity, total }
    }).filter((level) => level.price > 0)
  }
  return { bids: side(quote.bid, -1), asks: side(quote.ask, 1) }
}
