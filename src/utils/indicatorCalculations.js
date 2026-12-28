// Every function returns arrays the same length as its input, with null where
// there isn't enough history yet.

const empty = (length) => new Array(length).fill(null)
const pick = (bars, key) => bars.map((bar) => bar[key])
const typical = (bars) => bars.map((bar) => (bar.high + bar.low + bar.close) / 3)
const combine = (a, b, fn) =>
  a.map((value, i) => (value === null || b[i] === null ? null : fn(value, b[i])))

// Calls fn(start, end) for each full window, skipping leading nulls.
function rolling(values, period, fn) {
  const result = empty(values.length)
  let first = values.findIndex((value) => value !== null)
  if (first < 0) first = values.length
  for (let i = first + period - 1; i < values.length; i++) {
    result[i] = fn(i - period + 1, i)
  }
  return result
}

const highest = (values, period) =>
  rolling(values, period, (start, end) => {
    let max = -Infinity
    for (let i = start; i <= end; i++) max = Math.max(max, values[i])
    return max
  })

const lowest = (values, period) =>
  rolling(values, period, (start, end) => {
    let min = Infinity
    for (let i = start; i <= end; i++) min = Math.min(min, values[i])
    return min
  })

const rollingSum = (values, period) => {
  let sum = null
  return rolling(values, period, (start, end) => {
    if (sum === null) {
      sum = 0
      for (let i = start; i <= end; i++) sum += values[i]
    } else {
      sum += values[end] - values[start - 1]
    }
    return sum
  })
}

export const sma = (values, period) =>
  rollingSum(values, period).map((sum) => (sum === null ? null : sum / period))

// Exponential smoothing that starts from a simple average.
function smooth(values, period, weight) {
  const result = empty(values.length)
  let count = 0
  let sum = 0
  let previous = null
  values.forEach((value, i) => {
    if (value === null) return
    if (previous !== null) {
      previous += (value - previous) * weight
    } else {
      sum += value
      if (++count === period) previous = sum / period
    }
    result[i] = previous
  })
  return result
}

export const ema = (values, period) => smooth(values, period, 2 / (period + 1))
const wilder = (values, period) => smooth(values, period, 1 / period)

export function wma(values, period) {
  const weight = (period * (period + 1)) / 2
  return rolling(values, period, (start, end) => {
    let sum = 0
    for (let i = start; i <= end; i++) sum += values[i] * (i - start + 1)
    return sum / weight
  })
}

export function vwma(bars, period) {
  const traded = rollingSum(
    bars.map((bar) => bar.close * bar.volume),
    period,
  )
  return combine(traded, rollingSum(pick(bars, 'volume'), period), (a, b) =>
    b === 0 ? null : a / b,
  )
}

export function rsi(values, period) {
  const change = values.map((value, i) => (i ? value - values[i - 1] : null))
  const gains = change.map((c) => (c === null ? null : Math.max(c, 0)))
  const losses = change.map((c) => (c === null ? null : Math.max(-c, 0)))
  return combine(wilder(gains, period), wilder(losses, period), (gain, loss) =>
    gain + loss === 0 ? 50 : (100 * gain) / (gain + loss),
  )
}

export function macd(values, fast, slow, signalPeriod) {
  const line = combine(ema(values, fast), ema(values, slow), (a, b) => a - b)
  const signal = ema(line, signalPeriod)
  return { line, signal, histogram: combine(line, signal, (a, b) => a - b) }
}

export function stochastic(bars, period, smoothing, signalPeriod) {
  const high = highest(pick(bars, 'high'), period)
  const low = lowest(pick(bars, 'low'), period)
  const raw = bars.map((bar, i) => {
    if (high[i] === null) return null
    const range = high[i] - low[i]
    return range === 0 ? 50 : (100 * (bar.close - low[i])) / range
  })
  const k = sma(raw, smoothing)
  return { k, d: sma(k, signalPeriod) }
}

export function cci(bars, period) {
  const price = typical(bars)
  const average = sma(price, period)
  return rolling(price, period, (start, end) => {
    let deviation = 0
    for (let i = start; i <= end; i++) {
      deviation += Math.abs(price[i] - average[end])
    }
    deviation /= period
    return deviation === 0
      ? 0
      : (price[end] - average[end]) / (0.015 * deviation)
  })
}

export function bollinger(values, period, multiplier) {
  const middle = sma(values, period)
  const deviation = rolling(values, period, (start, end) => {
    let sum = 0
    for (let i = start; i <= end; i++) sum += (values[i] - middle[end]) ** 2
    return Math.sqrt(sum / period)
  })
  return {
    upper: combine(middle, deviation, (a, b) => a + b * multiplier),
    middle,
    lower: combine(middle, deviation, (a, b) => a - b * multiplier),
  }
}

export function atr(bars, period) {
  const range = bars.map((bar, i) => {
    if (i === 0) return bar.high - bar.low
    const close = bars[i - 1].close
    return Math.max(bar.high, close) - Math.min(bar.low, close)
  })
  return wilder(range, period)
}

// direction is 1 in an uptrend and -1 in a downtrend.
export function supertrend(bars, period, multiplier) {
  const range = atr(bars, period)
  const value = empty(bars.length)
  const direction = empty(bars.length)
  let upper = Infinity
  let lower = -Infinity
  let trend = 1

  bars.forEach((bar, i) => {
    if (range[i] === null) return
    const middle = (bar.high + bar.low) / 2
    const previousClose = bars[i - 1]?.close ?? bar.close
    const nextUpper = middle + multiplier * range[i]
    const nextLower = middle - multiplier * range[i]
    // Bands only tighten until price closes beyond them.
    if (nextUpper < upper || previousClose > upper) upper = nextUpper
    if (nextLower > lower || previousClose < lower) lower = nextLower
    if (trend === 1 && bar.close < lower) trend = -1
    else if (trend === -1 && bar.close > upper) trend = 1
    value[i] = trend === 1 ? lower : upper
    direction[i] = trend
  })
  return { value, direction }
}

export function keltner(bars, period, atrPeriod, multiplier) {
  const middle = ema(pick(bars, 'close'), period)
  const range = atr(bars, atrPeriod)
  return {
    upper: combine(middle, range, (a, b) => a + b * multiplier),
    middle,
    lower: combine(middle, range, (a, b) => a - b * multiplier),
  }
}

// Restarts every trading day, so on daily and longer candles it equals the
// typical price.
export function vwap(bars) {
  let day = null
  let traded = 0
  let volume = 0
  return typical(bars).map((price, i) => {
    const barDay = Math.floor(bars[i].time / 86400)
    if (barDay !== day) {
      day = barDay
      traded = 0
      volume = 0
    }
    traded += price * bars[i].volume
    volume += bars[i].volume
    return volume === 0 ? price : traded / volume
  })
}

export function obv(bars) {
  let total = 0
  return bars.map((bar, i) => {
    if (i) total += Math.sign(bar.close - bars[i - 1].close) * bar.volume
    return total
  })
}

export function mfi(bars, period) {
  const price = typical(bars)
  const flow = (sign) =>
    bars.map((bar, i) => {
      if (i === 0) return null
      return Math.sign(price[i] - price[i - 1]) === sign
        ? price[i] * bar.volume
        : 0
    })
  return combine(
    rollingSum(flow(1), period),
    rollingSum(flow(-1), period),
    (up, down) => (up + down === 0 ? 50 : (100 * up) / (up + down)),
  )
}
