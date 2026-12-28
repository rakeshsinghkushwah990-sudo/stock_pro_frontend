import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useWatchlist } from '../hooks/useWatchlist'
import {
  changeColor,
  formatChange,
  formatDate,
  formatPercent,
  formatPrice,
  getDaysSince,
} from '../lib/format'
import { selectQuote } from '../store/stockSlice'
import { selectStockName } from '../store/watchlistSlice'
import { IconButton } from './Icon'
import WatchlistStatus from './WatchlistStatus'

const COLUMNS = ['Company', 'LTP', 'Change', 'Change %', 'Added on', 'Days']

function AddStock({ onAdd }) {
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const symbol = text.trim().toUpperCase()

  async function submit(event) {
    event.preventDefault()
    if (!symbol || saving) return
    setSaving(true)
    if (await onAdd(symbol)) setText('')
    setSaving(false)
  }

  return (
    <form onSubmit={submit} className="flex max-w-sm gap-2 px-3 py-2">
      <input
        aria-label="NSE symbol"
        placeholder="Symbol from your stock list"
        value={text}
        maxLength={20}
        autoComplete="off"
        spellCheck="false"
        readOnly={saving}
        onChange={(event) => setText(event.target.value)}
        className="w-full min-w-0 rounded bg-neutral-900 px-2.5 py-1.5"
      />
      <button
        type="submit"
        disabled={!symbol || saving}
        className="shrink-0 cursor-pointer rounded bg-neutral-200 px-3 font-medium text-black disabled:cursor-default disabled:opacity-40"
      >
        {saving ? 'Adding…' : 'Add stock'}
      </button>
    </form>
  )
}

function Row({ symbol, addedAt, onOpen, onRemove }) {
  const name = useSelector(selectStockName(symbol))
  const quote = useSelector(selectQuote(symbol))
  const color = quote ? changeColor(quote.change) : ''
  const days = getDaysSince(addedAt)

  return (
    <tr className="border-t border-neutral-900 hover:bg-neutral-950">
      <td className="py-2 pl-3">
        <button
          type="button"
          title={`Open the ${symbol} chart`}
          onClick={() => onOpen(symbol)}
          className="cursor-pointer font-medium text-white hover:underline"
        >
          {symbol}
        </button>
      </td>
      <td className="py-2 pl-4 text-neutral-400">{name}</td>
      <td className="py-2 pl-4 text-right">
        {quote ? formatPrice(quote.last) : '–'}
      </td>
      <td className={`py-2 pl-4 text-right ${color}`}>
        {quote ? formatChange(quote.change) : '–'}
      </td>
      <td className={`py-2 pl-4 text-right ${color}`}>
        {quote ? formatPercent(quote.changePercent) : '–'}
      </td>
      <td className="py-2 pl-4 text-right">
        {formatDate(addedAt)}
      </td>
      <td className="py-2 pl-4 text-right">
        {days < 1 ? 'Today' : `${days} ${days === 1 ? 'day' : 'days'}`}
      </td>
      <td className="py-1 pr-3 pl-4 text-right">
        <IconButton
          icon="trash"
          label={`Remove ${symbol}`}
          onClick={() => onRemove(symbol)}
        />
      </td>
    </tr>
  )
}

function WatchlistPage({ onOpen }) {
  const { items, reload, add, remove } = useWatchlist()

  // Picks up changes made on other devices.
  useEffect(() => {
    reload()
  }, [reload])

  return (
    <section aria-label="Watchlist" className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl py-3">
        <h2 className="px-3 py-1 text-base font-medium text-white">Watchlist</h2>
        <AddStock onAdd={add} />
        <WatchlistStatus empty="No stocks here yet. Enter a symbol above to add one." />
        {items.length > 0 && (
          <div className="relative overflow-x-auto pt-2">
            <table className="w-full whitespace-nowrap tabular-nums">
              <thead className="text-xs text-neutral-400">
                <tr>
                  <th className="py-1.5 pl-3 text-left font-normal">Symbol</th>
                  {COLUMNS.map((column) => (
                    <th
                      key={column}
                      className={`py-1.5 pl-4 font-normal ${column === 'Company' ? 'text-left' : 'text-right'}`}
                    >
                      {column}
                    </th>
                  ))}
                  <th>
                    <span className="sr-only">Remove</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ symbol, addedAt }) => (
                  <Row
                    key={symbol}
                    symbol={symbol}
                    addedAt={addedAt}
                    onOpen={onOpen}
                    onRemove={remove}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

export default WatchlistPage
