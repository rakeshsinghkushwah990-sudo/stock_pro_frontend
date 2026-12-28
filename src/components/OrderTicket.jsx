import { useState } from 'react'
import { formatMoney, formatPrice, formatQuantity } from '../lib/format'
import {
  checkOrder,
  getAvailableCash,
  getAvailableShares,
} from '../lib/terminal'
import Segmented from './Segmented'

const SIDES = [
  { value: 'buy', label: 'Buy' },
  { value: 'sell', label: 'Sell' },
]
const TYPES = [
  { value: 'market', label: 'Market' },
  { value: 'limit', label: 'Limit' },
]

function NumberField({ label, value, onChange, ...input }) {
  return (
    <label className="flex items-center rounded-md bg-neutral-900 pl-3 text-neutral-400 focus-within:outline-2 focus-within:outline-neutral-400">
      {label}
      <input
        type="number"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full min-w-0 flex-1 bg-transparent py-2.5 pr-3 text-right text-white tabular-nums outline-none"
        {...input}
      />
    </label>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-neutral-400">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
}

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

  // Clears the last message whenever the order changes.
  const editing = (update) => (value) => {
    update(value)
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
    <form
      aria-label="Place an order"
      onSubmit={submit}
      noValidate
      className="space-y-3"
    >
      <Segmented
        label="Side"
        options={SIDES}
        value={side}
        onChange={editing(setSide)}
        className="font-medium"
      />
      <Segmented
        label="Order type"
        options={TYPES}
        value={type}
        onChange={editing((value) => {
          setType(value)
          setPrice(quote.last.toFixed(2))
        })}
      />
      <NumberField
        label="Quantity"
        inputMode="numeric"
        min="1"
        step="1"
        value={quantity}
        onChange={editing(setQuantity)}
      />
      {type === 'limit' && (
        <NumberField
          label="Limit price"
          inputMode="decimal"
          min="0.05"
          step="0.05"
          value={price}
          onChange={editing(setPrice)}
        />
      )}

      <dl className="space-y-1.5 py-1 text-xs">
        {type === 'market' && (
          <Row label="Market price" value={formatPrice(marketPrice)} />
        )}
        <Row
          label="Estimated value"
          value={Number.isFinite(estimate) ? formatMoney(estimate) : '–'}
        />
        {!buying && (
          <Row
            label="Available shares"
            value={formatQuantity(getAvailableShares(state, symbol))}
          />
        )}
        {buying && (
          <Row
            label="Available cash"
            value={formatMoney(getAvailableCash(state))}
          />
        )}
      </dl>

      <button
        type="submit"
        className={`w-full cursor-pointer rounded-md py-2.5 font-semibold text-black hover:brightness-110 ${buying ? 'bg-up' : 'bg-down'}`}
      >
        {buying ? 'Buy' : 'Sell'} {symbol}
      </button>
      <p
        role="status"
        className={`min-h-4 text-xs ${message?.error ? 'text-down' : 'text-neutral-300'}`}
      >
        {message?.text}
      </p>
    </form>
  )
}

export default OrderTicket
