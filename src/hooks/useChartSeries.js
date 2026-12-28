import {
  AreaSeries,
  BarSeries,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
} from 'lightweight-charts'
import { createContext, useEffect, useRef, useState } from 'react'
import { createPriceBand } from '../utils/priceBand'

const SERIES = {
  area: AreaSeries,
  bar: BarSeries,
  candlestick: CandlestickSeries,
  histogram: HistogramSeries,
  line: LineSeries,
}

// { chart, element, alive } for the chart that surrounds a component.
export const ChartContext = createContext(null)

// Draws `series` ([{ key, type, options, levels, band, length, getPoint(index) }])
// in the price panel or in a panel of its own. Returns that panel's top position.
// dataKey must change whenever past points change, not just the latest one.
export function useChartSeries(
  api,
  { series, dataKey, ownPane = false, stretch = 1 },
) {
  const drawn = useRef(new Map())
  const [top, setTop] = useState(null)
  const shape = series.map(({ key, type }) => `${key}:${type}`).join()

  useEffect(() => {
    if (!api) return
    const pane = ownPane ? api.chart.addPane() : api.chart.panes()[0]
    if (ownPane) pane.setStretchFactor(stretch)
    const entries = new Map()
    for (const part of shape.split(',')) {
      const [key, type] = part.split(':')
      entries.set(key, { line: pane.addSeries(SERIES[type]) })
    }
    drawn.current = entries

    // Panels move when others are added, removed or resized, and the library
    // reuses their elements, so look this panel up again on every change.
    const measure = () => {
      const element = pane.getHTMLElement()
      if (!element) return
      const start = api.element.getBoundingClientRect().top
      setTop(element.getBoundingClientRect().top - start)
    }
    const observer = new MutationObserver(measure)
    let frame = null
    if (ownPane) {
      // The panel may already be in place, with no change left to observe.
      frame = requestAnimationFrame(measure)
      observer.observe(api.element, {
        subtree: true,
        childList: true,
        attributeFilter: ['style', 'width', 'height'],
      })
    }

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      drawn.current = new Map()
      if (!api.alive) return
      entries.forEach(({ line }) => api.chart.removeSeries(line))
    }
  }, [api, ownPane, stretch, shape])

  useEffect(() => {
    if (!api) return
    for (const { key, options, levels, band, length, getPoint } of series) {
      const entry = drawn.current.get(key)
      if (entry.options !== options) {
        entry.line.applyOptions(options)
        entry.options = options
      }
      if (levels && !entry.levels) {
        entry.levels = levels.map(({ price, color, lineStyle }) =>
          entry.line.createPriceLine({
            price,
            color,
            lineWidth: 1,
            lineStyle,
            axisLabelVisible: false,
          }),
        )
      }
      if (band && !entry.band) {
        entry.band = createPriceBand(band)
        entry.line.attachPrimitive(entry.band)
      }
      const added = length - entry.length
      if (entry.dataKey === dataKey && (added === 0 || added === 1)) {
        if (length) entry.line.update(getPoint(length - 1))
      } else {
        entry.line.setData(Array.from({ length }, (_, i) => getPoint(i)))
      }
      entry.dataKey = dataKey
      entry.length = length
    }
  }, [api, ownPane, stretch, shape, series, dataKey])

  return top
}
