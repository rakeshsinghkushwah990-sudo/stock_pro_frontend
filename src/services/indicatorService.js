import { readStorage, writeStorage } from '../lib/storage.js'
import * as calc from '../utils/indicatorCalculations.js'

const STORAGE_KEY = 'stock-pro:indicators'

export const COLORS = {
  blue: '#338ced',
  orange: '#e76624',
  aqua: '#00a888',
  yellow: '#d28e05',
  magenta: '#e24d8b',
  violet: '#9887ef',
  gray: '#737373',
  up: '#10a37f',
  down: '#e5484d',
}

const closes = (bars) => bars.map((bar) => bar.close)
const period = (value) => ({ key: 'period', label: 'Length', value })
const multiplier = (value) => ({
  key: 'multiplier',
  label: 'Multiplier',
  value,
  min: 0.1,
  step: 0.1,
})
// Guide lines across an indicator's panel.
const dotted = (price) => ({ price, color: '#525252', lineStyle: 2 })
const dashed = (price) => ({ price, color: '#787b86', lineStyle: 3 })
const line = (key, label, color) => ({ key, label, color, type: 'line' })

const movingAverage = (name, color, calculate) => ({
  name,
  group: 'Moving averages',
  overlay: true,
  params: [period(20)],
  series: [line('value', name, color)],
  calculate: (bars, params) => ({ value: calculate(bars, params.period) }),
})

const bands = (name, color, params, calculate) => ({
  name,
  group: 'Volatility',
  overlay: true,
  params,
  series: [
    line('upper', 'Upper', color),
    line('middle', 'Middle', COLORS.gray),
    line('lower', 'Lower', color),
  ],
  calculate,
})

// overlay: drawn on the price chart; otherwise it gets its own panel.
// band: a shaded area between two values.
// stretch: the panel's height compared with other indicators (1 by default).
// colors: extra colors for series whose color changes from bar to bar.
export const INDICATORS = {
  sma: movingAverage('SMA', COLORS.blue, (bars, n) => calc.sma(closes(bars), n)),
  ema: movingAverage('EMA', COLORS.orange, (bars, n) =>
    calc.ema(closes(bars), n),
  ),
  wma: movingAverage('WMA', COLORS.yellow, (bars, n) =>
    calc.wma(closes(bars), n),
  ),
  vwma: movingAverage('VWMA', COLORS.magenta, calc.vwma),

  rsi: {
    name: 'RSI',
    group: 'Momentum',
    params: [period(14)],
    series: [line('value', 'RSI', '#7e57c2')],
    levels: [dashed(40), dashed(50), dashed(60)],
    band: { from: 40, to: 60, color: '#7e57c238' },
    stretch: 2.4,
    calculate: (bars, p) => ({ value: calc.rsi(closes(bars), p.period) }),
  },
  macd: {
    name: 'MACD',
    group: 'Momentum',
    params: [
      { key: 'fast', label: 'Fast length', value: 12 },
      { key: 'slow', label: 'Slow length', value: 26 },
      { key: 'signal', label: 'Signal length', value: 9 },
    ],
    series: [
      {
        key: 'histogram',
        label: 'Histogram',
        color: COLORS.gray,
        type: 'histogram',
      },
      line('line', 'MACD', COLORS.blue),
      line('signal', 'Signal', COLORS.orange),
    ],
    calculate: (bars, p) => calc.macd(closes(bars), p.fast, p.slow, p.signal),
  },
  stochastic: {
    name: 'Stochastic',
    group: 'Momentum',
    params: [
      { key: 'period', label: '%K length', value: 14 },
      { key: 'smoothing', label: '%K smoothing', value: 3 },
      { key: 'signal', label: '%D length', value: 3 },
    ],
    series: [line('k', '%K', COLORS.blue), line('d', '%D', COLORS.orange)],
    levels: [dotted(20), dotted(80)],
    calculate: (bars, p) =>
      calc.stochastic(bars, p.period, p.smoothing, p.signal),
  },
  cci: {
    name: 'CCI',
    group: 'Momentum',
    params: [period(20)],
    series: [line('value', 'CCI', COLORS.aqua)],
    levels: [dotted(-100), dotted(100)],
    calculate: (bars, p) => ({ value: calc.cci(bars, p.period) }),
  },

  bollinger: bands(
    'Bollinger Bands',
    COLORS.blue,
    [period(20), multiplier(2)],
    (bars, p) => calc.bollinger(closes(bars), p.period, p.multiplier),
  ),
  atr: {
    name: 'ATR',
    group: 'Volatility',
    params: [period(14)],
    series: [line('value', 'ATR', COLORS.magenta)],
    calculate: (bars, p) => ({ value: calc.atr(bars, p.period) }),
  },
  supertrend: {
    name: 'Supertrend',
    group: 'Volatility',
    overlay: true,
    params: [period(10), multiplier(3)],
    series: [
      {
        ...line('value', 'Supertrend'),
        getColor: (i, { direction }, colors) =>
          direction[i] === 1 ? colors.up : colors.down,
      },
    ],
    colors: [
      { key: 'up', label: 'Uptrend', color: COLORS.up },
      { key: 'down', label: 'Downtrend', color: COLORS.down },
    ],
    calculate: (bars, p) => calc.supertrend(bars, p.period, p.multiplier),
  },
  keltner: bands(
    'Keltner Channels',
    COLORS.aqua,
    [
      period(20),
      { key: 'atrPeriod', label: 'ATR length', value: 10 },
      multiplier(2),
    ],
    (bars, p) => calc.keltner(bars, p.period, p.atrPeriod, p.multiplier),
  ),

  volume: {
    name: 'Volume',
    group: 'Volume',
    params: [],
    series: [
      {
        key: 'value',
        label: 'Volume',
        type: 'histogram',
        getColor: (i, { rising }, colors) =>
          rising[i] ? colors.up : colors.down,
      },
    ],
    colors: [
      { key: 'up', label: 'Rising', color: '#1d5647' },
      { key: 'down', label: 'Falling', color: '#6b2a2d' },
    ],
    compact: true,
    calculate: (bars) => ({
      value: bars.map((bar) => bar.volume),
      rising: bars.map((bar) => bar.close >= bar.open),
    }),
  },
  vwap: {
    name: 'VWAP',
    group: 'Volume',
    overlay: true,
    params: [],
    series: [line('value', 'VWAP', COLORS.violet)],
    calculate: (bars) => ({ value: calc.vwap(bars) }),
  },
  obv: {
    name: 'OBV',
    group: 'Volume',
    params: [],
    series: [line('value', 'OBV', COLORS.yellow)],
    compact: true,
    calculate: (bars) => ({ value: calc.obv(bars) }),
  },
  mfi: {
    name: 'MFI',
    group: 'Volume',
    params: [period(14)],
    series: [line('value', 'MFI', COLORS.aqua)],
    levels: [dotted(20), dotted(80)],
    calculate: (bars, p) => ({ value: calc.mfi(bars, p.period) }),
  },
}

// What the Add indicator menu offers.
export const INDICATOR_MENU = [
  { type: 'sma', params: { period: 20 }, color: COLORS.blue },
  { type: 'sma', params: { period: 50 }, color: COLORS.orange },
  { type: 'sma', params: { period: 200 }, color: COLORS.magenta },
  { type: 'ema', params: { period: 9 }, color: COLORS.aqua },
  { type: 'ema', params: { period: 20 }, color: COLORS.yellow },
  { type: 'ema', params: { period: 50 }, color: COLORS.violet },
  ...Object.keys(INDICATORS)
    .filter((type) => type !== 'sma' && type !== 'ema')
    .map((type) => ({ type })),
]

export const getColorFields = ({ series, colors = [] }) => [
  ...series.filter((item) => item.color),
  ...colors,
]

const defaults = (fields, property) =>
  Object.fromEntries(fields.map((field) => [field.key, field[property]]))

export function createIndicator({ type, params, color }) {
  const definition = INDICATORS[type]
  const colors = defaults(getColorFields(definition), 'color')
  if (color) colors.value = color
  return {
    id: crypto.randomUUID(),
    type,
    visible: true,
    params: { ...defaults(definition.params, 'value'), ...params },
    colors,
  }
}

export function getIndicatorLabel({ type, params }) {
  const definition = INDICATORS[type]
  return [
    definition.name,
    ...definition.params.map(({ key }) => params[key]),
  ].join(' ')
}

export const isValidParam = ({ min = 1, step = 1 }, value) =>
  value >= min && value <= 500 && (step !== 1 || Number.isInteger(value))

export function loadIndicators() {
  const saved = readStorage(STORAGE_KEY)
  if (!Array.isArray(saved)) {
    return [
      createIndicator({ type: 'volume' }),
      createIndicator(INDICATOR_MENU[0]),
    ]
  }
  return saved
    .filter((item) => Object.hasOwn(INDICATORS, item?.type))
    .map((item) => {
      const fresh = createIndicator({ type: item.type })
      for (const field of INDICATORS[item.type].params) {
        const value = item.params?.[field.key]
        if (isValidParam(field, value)) fresh.params[field.key] = value
      }
      for (const key of Object.keys(fresh.colors)) {
        const value = item.colors?.[key]
        if (/^#[0-9a-f]{6}$/i.test(value)) fresh.colors[key] = value
      }
      return { ...fresh, visible: item.visible !== false }
    })
}

export const saveIndicators = (indicators) =>
  writeStorage(STORAGE_KEY, indicators)
