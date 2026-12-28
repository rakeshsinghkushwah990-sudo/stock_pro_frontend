import { useMemo, useState } from 'react'
import {
  changeColor,
  formatChange,
  formatPercent,
  formatPrice,
  formatQuantity,
} from '../lib/format'
import { aggregate } from '../lib/market'
import PriceChart from './PriceChart'

const TIMEFRAMES = [1, 5, 15]

function ChartPanel({ stock, candles, quote }) {
  const [minutes, setMinutes] = useState(1)
  const [hovered, setHovered] = useState(null)
  const bars = useMemo(() => aggregate(candles, minutes), [candles, minutes])
  const bar = hovered ?? bars[bars.length - 1]

  return (
    <section
      aria-label={`${stock.symbol} chart`}
      className="flex min-h-0 flex-col bg-black"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-4 pt-3">
        <div>
          <h2 className="text-lg font-semibold text-white">{stock.symbol}</h2>
          <p className="text-xs text-neutral-400">
            {stock.name}, {stock.sector}
          </p>
        </div>
        <div className="font-mono tabular-nums sm:text-right">
          <p className="text-lg text-white">{formatPrice(quote.last)}</p>
          <p className={`text-xs ${changeColor(quote.change)}`}>
            {formatChange(quote.change)} ({formatPercent(quote.changePercent)})
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2">
        <div role="group" aria-label="Candle length" className="flex gap-1">
          {TIMEFRAMES.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === minutes}
              onClick={() => {
                setHovered(null)
                setMinutes(value)
              }}
              className="cursor-pointer rounded px-2.5 py-1 text-xs text-neutral-400 hover:text-white aria-pressed:bg-neutral-800 aria-pressed:text-white"
            >
              {value}m
            </button>
          ))}
        </div>
        <dl className="flex flex-wrap gap-x-4 font-mono text-xs tabular-nums">
          {[
            ['Open', formatPrice(bar.open)],
            ['High', formatPrice(bar.high)],
            ['Low', formatPrice(bar.low)],
            ['Close', formatPrice(bar.close)],
            ['Volume', formatQuantity(bar.volume)],
          ].map(([label, value]) => (
            <div key={label} className="flex gap-1.5">
              <dt className="font-sans text-neutral-400">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <PriceChart
        bars={bars}
        view={`${stock.symbol}:${minutes}`}
        label={`${stock.symbol} simulated ${minutes}-minute candles and volume`}
        onHover={setHovered}
      />
    </section>
  )
}

export default ChartPanel
