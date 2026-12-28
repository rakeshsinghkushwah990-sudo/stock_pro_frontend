import { formatPrice, formatQuantity } from '../lib/format'
import { getDepth } from '../lib/market'

function Level({ level, max, side }) {
  const color = side === 'bid' ? 'text-up' : 'text-down'
  const bar = side === 'bid' ? 'bg-up/20' : 'bg-down/20'
  return (
    <tr className="relative">
      <td className={`px-4 py-0.5 ${color}`}>
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 right-0 ${bar}`}
          style={{ width: `${(level.total / max) * 100}%` }}
        />
        <span className="relative">{formatPrice(level.price)}</span>
      </td>
      <td className="relative py-0.5 text-right">
        {formatQuantity(level.quantity)}
      </td>
      <td className="relative px-4 py-0.5 text-right text-neutral-400">
        {formatQuantity(level.total)}
      </td>
    </tr>
  )
}

function OrderBook({ symbol, quote }) {
  const { bids, asks } = getDepth(symbol, quote)
  const max = Math.max(...[...bids, ...asks].map((level) => level.total))

  return (
    <section aria-label="Order book" className="flex-1 bg-black py-3">
      <h2 className="px-4 pb-2 font-medium text-white">Order book</h2>
      <table className="w-full font-mono text-xs tabular-nums">
        <thead className="font-sans text-neutral-400">
          <tr>
            <th className="px-4 pb-1 text-left font-normal">Price</th>
            <th className="pb-1 text-right font-normal">Quantity</th>
            <th className="px-4 pb-1 text-right font-normal">Total</th>
          </tr>
        </thead>
        <tbody>
          {[...asks].reverse().map((level) => (
            <Level key={level.price} level={level} max={max} side="ask" />
          ))}
        </tbody>
        <tbody>
          <tr>
            <td colSpan={3} className="px-4 py-2 text-sm text-white">
              {formatPrice(quote.last)}
              <span className="ml-2 font-sans text-xs text-neutral-400">
                Last price
              </span>
            </td>
          </tr>
        </tbody>
        <tbody>
          {bids.map((level) => (
            <Level key={level.price} level={level} max={max} side="bid" />
          ))}
        </tbody>
      </table>
    </section>
  )
}

export default OrderBook
