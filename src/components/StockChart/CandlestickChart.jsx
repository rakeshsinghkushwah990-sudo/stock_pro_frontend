import { createChart } from 'lightweight-charts'
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react'
import { ChartContext, useChartSeries } from '../../hooks/useChartSeries'
import {
  getRangeStart,
  isIntraday,
  toHeikinAshi,
} from '../../utils/chartHelpers'

const UP = '#10a37f'
const DOWN = '#e5484d'
const LINE = '#338ced'
const PRICE_FORMAT = { type: 'price', precision: 2, minMove: 0.05 }

const CANDLES = {
  upColor: UP,
  downColor: DOWN,
  borderUpColor: UP,
  borderDownColor: DOWN,
  wickUpColor: UP,
  wickDownColor: DOWN,
  priceFormat: PRICE_FORMAT,
}
const STYLES = {
  candlestick: { type: 'candlestick', options: CANDLES },
  heikinAshi: { type: 'candlestick', options: CANDLES },
  bar: {
    type: 'bar',
    options: { upColor: UP, downColor: DOWN, priceFormat: PRICE_FORMAT },
  },
  line: {
    type: 'line',
    options: { color: LINE, lineWidth: 2, priceFormat: PRICE_FORMAT },
  },
  area: {
    type: 'area',
    options: {
      lineColor: LINE,
      lineWidth: 2,
      topColor: `${LINE}55`,
      bottomColor: `${LINE}00`,
      priceFormat: PRICE_FORMAT,
    },
  },
}

const createOptions = () => ({
  autoSize: true,
  layout: {
    background: { color: '#000000' },
    textColor: '#8a8a8a',
    fontSize: 11,
    fontFamily: getComputedStyle(document.body).fontFamily,
    panes: { separatorColor: '#262626', separatorHoverColor: '#404040' },
  },
  grid: { vertLines: { color: '#0f0f0f' }, horzLines: { color: '#0f0f0f' } },
  crosshair: { mode: 0 },
  rightPriceScale: { borderVisible: false },
  timeScale: { borderVisible: false, minBarSpacing: 0.01 },
})

// The price chart. Indicators are passed as children and draw onto it. dataKey
// changes with the candles; viewKey only when the chart should be repositioned.
function CandlestickChart({
  ref,
  bars,
  dataKey,
  viewKey,
  type,
  interval,
  view,
  label,
  onHover,
  children,
}) {
  const [api, setApi] = useState(null)

  const attach = useCallback(
    (element) => {
      const chart = createChart(element, createOptions())
      const [pricePane] = chart.panes()
      pricePane.setPreserveEmptyPane(true)
      pricePane.setStretchFactor(4)
      chart.subscribeCrosshairMove(({ time, logical }) =>
        onHover(time === undefined ? null : logical),
      )
      const next = { chart, element, alive: true }
      setApi(next)
      return () => {
        next.alive = false
        chart.remove()
        setApi(null)
      }
    },
    [onHover],
  )

  const series = useMemo(() => {
    const candles = type === 'heikinAshi' ? toHeikinAshi(bars) : bars
    const closeOnly = type === 'line' || type === 'area'
    const getPoint = (i) =>
      closeOnly ? { time: bars[i].time, value: bars[i].close } : candles[i]
    return [{ key: 'price', ...STYLES[type], length: bars.length, getPoint }]
  }, [bars, type])

  useChartSeries(api, { series, dataKey: `${dataKey}:${type}` })

  const showView = useEffectEvent(() => {
    if (!api || bars.length === 0) return
    const { chart } = api
    const timeScale = chart.timeScale()
    const start = getRangeStart(bars, view.range)
    let from = 0
    if (start !== null) from = bars.findIndex(({ time }) => time >= start)
    if (!view.range) {
      from = bars.length - Math.max(40, Math.round(timeScale.width() / 8))
    }
    const space = Math.max(3, (bars.length - from) * 0.03)
    timeScale.applyOptions({ timeVisible: isIntraday(interval) })
    timeScale.setVisibleLogicalRange({ from, to: bars.length + space })
    chart.panes().forEach((_, index) => {
      chart.priceScale('right', index).applyOptions({ autoScale: true })
    })
  })

  useEffect(() => {
    showView()
  }, [api, viewKey, view])

  useImperativeHandle(
    ref,
    () => ({
      zoom(factor) {
        const timeScale = api?.chart.timeScale()
        const range = timeScale?.getVisibleLogicalRange()
        if (!range) return
        // Zoom around the latest candle if it's in view, like a trader expects.
        const last = bars.length - 1
        const anchor =
          range.from < last && last < range.to
            ? last
            : (range.from + range.to) / 2
        timeScale.setVisibleLogicalRange({
          from: anchor - (anchor - range.from) * factor,
          to: anchor + (range.to - anchor) * factor,
        })
      },
    }),
    [api, bars],
  )

  return (
    <div className="relative min-h-0 flex-1 overflow-hidden">
      <div
        ref={attach}
        role="img"
        aria-label={label}
        className="absolute inset-0"
      />
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-start gap-0.5 px-2 py-1.5 pr-16 text-xs tabular-nums">
        <ChartContext value={api}>{children}</ChartContext>
      </div>
    </div>
  )
}

export default CandlestickChart
