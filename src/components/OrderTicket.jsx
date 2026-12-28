import { useState } from 'react'
import { formatMoney, formatPrice, formatQuantity } from '../lib/format'
import {
  checkOrder,
  getAvailableCash,
  getAvailableShares,
} from '../lib/terminal'

const inputClass =
  'mt-1 w-full rounded border border-neutral-700 bg-black px-3 py-2 font-mono tabular-nums'

function OrderTicket({ state, symbol, quote, onSubmit }) {
  const [side, setSide] = useState('buy')
  const [type, setType] = useState('market')
  const [quantity, setQuantity] = useState('1')
  const [price, setPrice] = useState('')
  const [message, setMessage] = useState(null)

  const buying = side === 'buy'
  const marketPrice = buying ? quote.ask : quote.bid
  const orderPrice = type === 'limit' ? Number(price) : marketPrice
  const estimate = orderPrice * Number(quantity)

  function change(update) {
    update()
    setMessage(null)
  }

  function submit(event) {
    event.preventDefault()
    const order = {
      symbol,
      side,
      type,
      quantity: Number(quantity),
      ...(type === 'limit' && { price: Number(price) }),
    }
    const error = checkOrder(state, order)
    if (!error) onSubmit(order)
    setMessage(
      error
        ? { error: true, text: error }
        : { text: `${buying ? 'Buy' : 'Sell'} order placed.` },
    )
  }

  return (
    <section aria-label="Place an order" className="bg-black p-4">
      <form onSubmit={submit} noValidate>
        <div role="group" aria-label="Side" className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={buying}
            onClick={() => change(() => setSide('buy'))}
            className="cursor-pointer rounded bg-neutral-900 py-2 font-medium text-neutral-300 aria-pressed:bg-up aria-pressed:text-black"
          >
            Buy
          </button>
          <button
            type="button"
            aria-pressed={!buying}
            onClick={() => change(() => setSide('sell'))}
            className="cursor-pointer rounded bg-neutral-900 py-2 font-medium text-neutral-300 aria-pressed:bg-down aria-pressed:text-black"
          >
            Sell
          </button>
        </div>

        <label className="mt-4 block text-xs text-neutral-400">
          Order type
          <select
            value={type}
            onChange={(event) =>
              change(() => {
                setType(event.target.value)
                setPrice(quote.last.toFixed(2))
              })
            }
            className="mt-1 w-full rounded border border-neutral-700 bg-black px-3 py-2 text-sm text-neutral-200"
          >
            <option value="market">Market</option>
            <option value="limit">Limit</option>
          </select>
        </label>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="block text-xs text-neutral-400">
            Quantity
            <input
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={quantity}
              onChange={(event) => change(() => setQuantity(event.target.value))}
              className={`${inputClass} text-sm text-neutral-200`}
            />
          </label>
          {type === 'limit' ? (
            <label className="block text-xs text-neutral-400">
              Limit price
              <input
                type="number"
                inputMode="decimal"
                min="0.05"
                step="0.05"
                value={price}
                onChange={(event) => change(() => setPrice(event.target.value))}
                className={`${inputClass} text-sm text-neutral-200`}
              />
            </label>
          ) : (
            <div className="text-xs text-neutral-400">
              Market price
              <p className="mt-1 border border-transparent py-2 font-mono text-sm text-neutral-200 tabular-nums">
                {formatPrice(marketPrice)}
              </p>
            </div>
          )}
        </div>

        <dl className="mt-3 space-y-1 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-neutral-400">Estimated value</dt>
            <dd className="font-mono tabular-nums">
              {Number.isFinite(estimate) ? formatMoney(estimate) : '–'}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-neutral-400">
              {buying ? 'Available cash' : 'Available shares'}
            </dt>
            <dd className="font-mono tabular-nums">
              {buying
                ? formatMoney(getAvailableCash(state))
                : formatQuantity(getAvailableShares(state, symbol))}
            </dd>
          </div>
        </dl>

        <button
          type="submit"
          className={`mt-4 w-full cursor-pointer rounded py-2.5 font-semibold text-black hover:brightness-110 ${buying ? 'bg-up' : 'bg-down'}`}
        >
          {buying ? 'Buy' : 'Sell'} {symbol}
        </button>
        <p
          role="status"
          className={`mt-2 min-h-5 text-xs ${message?.error ? 'text-down' : 'text-neutral-300'}`}
        >
          {message?.text}
        </p>
      </form>
    </section>
  )
}

export default OrderTicket
