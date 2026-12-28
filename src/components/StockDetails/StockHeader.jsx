import {
  changeColor,
  formatChange,
  formatPercent,
  formatPrice,
} from '../../lib/format'
import StockStatistics from './StockStatistics'

function StockHeader({ symbol, name, quote }) {
  return (
    <section
      aria-label="Selected stock"
      className="flex flex-wrap items-center gap-x-8 gap-y-2 border-b border-neutral-800 px-3 py-2"
    >
      <div className="min-w-0">
        <h2 className="truncate font-medium text-white">{name}</h2>
        <p className="text-xs text-neutral-400">{symbol}</p>
      </div>
      {quote && (
        <>
          <p className="flex items-baseline gap-2.5 tabular-nums">
            <span className="text-xl font-semibold text-white">
              {formatPrice(quote.last)}
            </span>
            <span className={changeColor(quote.change)}>
              {formatChange(quote.change)} ({formatPercent(quote.changePercent)})
            </span>
          </p>
          <StockStatistics quote={quote} />
        </>
      )}
    </section>
  )
}

export default StockHeader
