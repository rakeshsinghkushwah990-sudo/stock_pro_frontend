import { useState } from 'react'
import { useSelector } from 'react-redux'
import { formatPrice } from '../lib/format'
import { selectQuote } from '../store/stockSlice'
import Segmented from './Segmented'

const TYPES = [
  { value: 'ABOVE', label: 'Above' },
  { value: 'BELOW', label: 'Below' },
]
const MAX_PRICE = 9999999999

// Creates an alert, or edits the one given. onSubmit resolves to whether it
// was saved.
function AlertForm({ alert, submitLabel, onSubmit }) {
  const stocks = useSelector((state) => state.stocks.items)
  const current = useSelector((state) => state.stocks.selected)
  const [chosen, setChosen] = useState(alert?.symbol ?? null)
  const [type, setType] = useState(alert?.type ?? 'ABOVE')
  const [price, setPrice] = useState(alert ? String(alert.price) : '')
  const [saving, setSaving] = useState(false)

  const symbol = chosen ?? current ?? ''
  const stock = stocks.find((item) => item.symbol === symbol)
  const last = useSelector(selectQuote(symbol))?.last
  const target = Math.round(Number(price) * 100) / 100
  const valid = stock && target > 0 && target <= MAX_PRICE
  const reached =
    valid && last && (type === 'ABOVE' ? last >= target : last <= target)

  async function submit(event) {
    event.preventDefault()
    if (!valid || saving) return
    setSaving(true)
    const saved = await onSubmit({ stockId: stock.id, type, price: target })
    if (saved && !alert) setPrice('')
    setSaving(false)
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Stock"
          value={symbol}
          onChange={(event) => setChosen(event.target.value)}
          className="cursor-pointer rounded bg-neutral-900 px-2.5 py-2 text-white"
        >
          {stocks.map((item) => (
            <option key={item.symbol} value={item.symbol}>
              {item.symbol}
            </option>
          ))}
        </select>
        <Segmented
          label="Condition"
          options={TYPES}
          value={type}
          onChange={setType}
        />
        <input
          type="number"
          inputMode="decimal"
          aria-label="Alert price"
          placeholder="Price"
          min="0.01"
          max={MAX_PRICE}
          step="0.01"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          className="w-32 rounded bg-neutral-900 px-2.5 py-2 text-white tabular-nums"
        />
        <button
          type="submit"
          disabled={!valid || saving}
          className="cursor-pointer rounded bg-neutral-200 px-3 py-2 font-medium text-black disabled:cursor-default disabled:opacity-40"
        >
          {saving ? 'Saving…' : submitLabel}
        </button>
      </div>
      <p className="min-h-4 text-xs text-neutral-400">
        {last && `${symbol} is at ${formatPrice(last)}.`}
        {reached && (
          <span className="text-amber-400">
            {' '}
            It has already reached this price, so the alert will trigger at the
            next check.
          </span>
        )}
      </p>
    </form>
  )
}

export default AlertForm
