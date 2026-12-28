import { formatPrice, formatQuantity } from '../lib/format'
import { getOrderBook } from '../services/stockService'

const LEVELS = 5

function Side({ levels, max, color, bar }) {
  return (
    <tbody>
      {levels.map((level) => (
        <tr key={level.price}>
          <td className={`py-1 ${color}`}>{formatPrice(level.price)}</td>
          <td className="relative w-1/2 py-1 text-right">
            <span
              aria-hidden="true"
              className={`absolute inset-y-0.5 right-0 rounded-sm ${bar}`}
              style={{ width: `${(level.quantity / max) * 100}%` }}
            />
            <span className="relative pr-2">
              {formatQuantity(level.quantity)}
            </span>
          </td>
        </tr>
      ))}
    </tbody>
  )
}

function OrderBook({ symbol, quote }) {
  const { bids, asks } = getOrderBook(symbol, quote, LEVELS)
  const max = Math.max(...[...bids, ...asks].map((level) => level.quantity))

  return (
    <section aria-label="Order book">
      <h2 className="font-medium text-white">Order book</h2>
      <p className="pb-2 text-xs text-amber-400">Simulated, not market data</p>
      <table className="w-full text-xs tabular-nums">
        <thead className="text-neutral-500">
          <tr>
            <th className="pb-1 text-left font-normal">Price</th>
            <th className="pr-2 pb-1 text-right font-normal">Quantity</th>
          </tr>
        </thead>
        <Side
          levels={[...asks].reverse()}
          max={max}
          color="text-down"
          bar="bg-down/15"
        />
        <tbody>
          <tr>
            <td colSpan={2} className="py-2 text-sm font-medium text-white">
              {formatPrice(quote.last)}
            </td>
          </tr>
        </tbody>
        <Side levels={bids} max={max} color="text-up" bar="bg-up/15" />
      </table>
    </section>
  )
}

export default OrderBook
