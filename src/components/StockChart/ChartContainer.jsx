import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { useChartData } from '../../hooks/useChartData'
import { changeColor, formatCompact, formatPrice } from '../../lib/format'
import { readStorage, writeStorage } from '../../lib/storage'
import { loadIndicators, saveIndicators } from '../../services/indicatorService'
import {
  CHART_TYPES,
  formatBarDate,
  getRangeStart,
  INTERVALS,
  isIntraday,
  RANGES,
} from '../../utils/chartHelpers'
import Segmented from '../Segmented'
import CandlestickChart from './CandlestickChart'
import ChartToolbar from './ChartToolbar'
import IndicatorPanel from './IndicatorPanel'
import IndicatorSettings from './IndicatorSettings'
import VolumeChart from './VolumeChart'

const STORAGE_KEY = 'stock-pro:chart-settings'
const WEEK = 7 * 86400

function loadSettings() {
  const saved = readStorage(STORAGE_KEY)
  const pick = (options, value, fallback) =>
    options.some((option) => option.value === value) ? value : fallback
  return {
    interval: pick(INTERVALS, saved?.interval, '1D'),
    type: pick(CHART_TYPES, saved?.type, 'candlestick'),
  }
}

function BarValues({ bar }) {
  const color = changeColor(bar.close - bar.open)
  return [
    ['O', formatPrice(bar.open)],
    ['H', formatPrice(bar.high)],
    ['L', formatPrice(bar.low)],
    ['C', formatPrice(bar.close)],
    ['Vol', formatCompact(bar.volume)],
  ].map(([label, value]) => (
    <span key={label}>
      <span className="text-neutral-400">{label}</span>{' '}
      <span className={label === 'Vol' ? '' : color}>{value}</span>
    </span>
  ))
}

function ChartContainer({ symbol, name }) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)
  const [settings, setSettings] = useState(loadSettings)
  const [view, setView] = useState({ range: null })
  const [indicators, setIndicators] = useState(loadIndicators)
  const [editingId, setEditingId] = useState(null)
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const { interval, type } = settings
  const sessionCount = useSelector((state) => state.stocks.sessionCount)
  const listLoading = useSelector(
    ({ stocks }) => stocks.status === 'idle' || stocks.status === 'loading',
  )
  const { bars, dataKey, viewKey, status, error, retry } = useChartData(
    symbol,
    interval,
    sessionCount,
  )

  const bar = bars[hoveredIndex] ?? bars[bars.length - 1]
  const editing = indicators.find(({ id }) => id === editingId)
  const start = getRangeStart(bars, view.range)
  const isShort = start !== null && bars[0].time > start + WEEK

  function changeSettings(change) {
    const next = { ...settings, ...change }
    setSettings(next)
    writeStorage(STORAGE_KEY, next)
  }

  useEffect(() => saveIndicators(indicators), [indicators])

  const updateIndicator = (changed) =>
    setIndicators((current) =>
      current.map((item) => (item.id === changed.id ? changed : item)),
    )

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen()
    else containerRef.current.requestFullscreen()
  }

  return (
    <section
      ref={containerRef}
      aria-label="Stock chart"
      className="flex min-w-0 flex-1 flex-col bg-black"
    >
      <ChartToolbar
        interval={interval}
        onIntervalChange={(value) => changeSettings({ interval: value })}
        type={type}
        onTypeChange={(value) => changeSettings({ type: value })}
        indicators={indicators}
        onAddIndicator={(added) =>
          setIndicators((current) => [...current, added])
        }
        onZoom={(factor) => chartRef.current.zoom(factor)}
        onReset={() => setView({ range: null })}
        onFullscreen={toggleFullscreen}
      />

      <div className="relative flex min-h-0 flex-1 flex-col">
        <CandlestickChart
          ref={chartRef}
          bars={bars}
          dataKey={dataKey}
          viewKey={viewKey}
          type={type}
          interval={interval}
          view={view}
          label={symbol ? `${name} ${interval} chart` : 'Empty chart'}
          onHover={setHoveredIndex}
        >
          {bar && (
            <div className="flex flex-wrap gap-x-2.5 rounded bg-black/70 px-1">
              <span className="text-neutral-100">
                {symbol} {name !== symbol && name}, {interval}
              </span>
              <BarValues bar={bar} />
            </div>
          )}
          {indicators.map((indicator) => {
            const Panel =
              indicator.type === 'volume' ? VolumeChart : IndicatorPanel
            return (
              <Panel
                key={indicator.id}
                indicator={indicator}
                bars={bars}
                dataKey={dataKey}
                hoveredIndex={hoveredIndex}
                onChange={updateIndicator}
                onEdit={setEditingId}
                onRemove={(id) =>
                  setIndicators((current) =>
                    current.filter((item) => item.id !== id),
                  )
                }
              />
            )
          })}
        </CandlestickChart>

        {status !== 'ready' && (
          <div className="absolute inset-0 z-10 grid place-items-center bg-black/60 text-neutral-300">
            {!symbol ? (
              <p role="status">
                {listLoading ? 'Loading stocks…' : 'No stock selected.'}
              </p>
            ) : status === 'error' ? (
              <p role="alert" className="max-w-md p-4 text-center">
                {error}{' '}
                <button
                  type="button"
                  onClick={retry}
                  className="cursor-pointer text-white underline"
                >
                  Try again
                </button>
              </p>
            ) : (
              <p role="status">Loading candles… This can take about 15 seconds.</p>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-neutral-800 px-2 py-1 text-xs text-neutral-400">
        <Segmented
          small
          label="Date range"
          options={RANGES}
          value={view.range}
          onChange={(range) => setView({ range })}
        />
        {isShort && (
          <p role="status">
            {interval} candles start on {formatBarDate(bars[0].time)}.
            {isIntraday(interval) && ' Choose 1D or longer to see more.'}
          </p>
        )}
        {status === 'ready' && error && (
          <p role="alert" className="text-amber-400">
            Couldn’t update prices. {error}
          </p>
        )}
        <p className="ml-auto">NSE prices from Breeze, times in IST</p>
      </div>

      {editing && (
        <IndicatorSettings
          key={editing.id}
          indicator={editing}
          onChange={updateIndicator}
          onClose={() => setEditingId(null)}
        />
      )}
    </section>
  )
}

export default ChartContainer
