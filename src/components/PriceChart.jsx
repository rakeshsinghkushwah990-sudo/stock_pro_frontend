import {
  CandlestickSeries,
  createChart,
  HistogramSeries,
} from 'lightweight-charts'
import { useEffect, useRef } from 'react'

const UP = '#10a37f'
const DOWN = '#e5484d'
const VISIBLE_BARS = 90

// The library draws times as UTC, so shift them to show local time.
function toLocal(time) {
  return time - new Date(time * 1000).getTimezoneOffset() * 60
}

const toPrice = (bar) => ({ ...bar, time: toLocal(bar.time) })
const toVolume = (bar) => ({ time: toLocal(bar.time), value: bar.volume })

function PriceChart({ bars, view, label, onHover }) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)

  useEffect(() => {
    const chart = createChart(containerRef.current, {
      autoSize: true,
      layout: {
        background: { color: '#000000' },
        textColor: '#a3a3a3',
        panes: { separatorColor: '#262626' },
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: '#171717' },
      },
      rightPriceScale: { borderColor: '#262626' },
      timeScale: { borderColor: '#262626', timeVisible: true },
      crosshair: { mode: 0 },
    })
    // Rising candles are hollow, so direction doesn't depend on color alone.
    const price = chart.addSeries(CandlestickSeries, {
      upColor: '#000000',
      downColor: DOWN,
      borderUpColor: UP,
      borderDownColor: DOWN,
      wickUpColor: UP,
      wickDownColor: DOWN,
    })
    const volume = chart.addSeries(
      HistogramSeries,
      {
        color: '#525252',
        priceFormat: { type: 'volume' },
        priceLineVisible: false,
        lastValueVisible: false,
      },
      1,
    )
    chart.panes()[0].setStretchFactor(4)
    chart.panes()[1].setStretchFactor(1)
    chart.subscribeCrosshairMove((event) => {
      const bar = event.seriesData.get(price)
      const amount = event.seriesData.get(volume)
      onHover(bar && amount ? { ...bar, volume: amount.value } : null)
    })
    chartRef.current = { chart, price, volume, view: null }

    return () => {
      chartRef.current = null
      chart.remove()
    }
  }, [onHover])

  useEffect(() => {
    const current = chartRef.current
    if (current.view === view) {
      const last = bars[bars.length - 1]
      current.price.update(toPrice(last))
      current.volume.update(toVolume(last))
      return
    }
    current.view = view
    current.price.setData(bars.map(toPrice))
    current.volume.setData(bars.map(toVolume))
    current.price.priceScale().applyOptions({ autoScale: true })
    current.chart.timeScale().setVisibleLogicalRange({
      from: bars.length - VISIBLE_BARS,
      to: bars.length + 4,
    })
  }, [bars, view])

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={label}
      className="h-80 min-h-0 lg:h-auto lg:flex-1"
    />
  )
}

export default PriceChart
