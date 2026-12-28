import { formatCompact, formatPrice } from '../../lib/format'

function StockStatistics({ quote }) {
  const statistics = [
    ['Open', formatPrice(quote.open)],
    ['High', formatPrice(quote.high)],
    ['Low', formatPrice(quote.low)],
    ['Prev. close', formatPrice(quote.previousClose)],
    ['Volume', formatCompact(quote.volume)],
  ]
  return (
    <dl className="flex flex-wrap gap-x-5 gap-y-1 text-xs tabular-nums">
      {statistics.map(([label, value]) => (
        <div key={label}>
          <dt className="text-neutral-400">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export default StockStatistics
