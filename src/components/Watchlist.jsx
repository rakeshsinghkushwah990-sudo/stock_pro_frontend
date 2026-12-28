import { useState } from 'react'
import { changeColor, formatPercent, formatPrice } from '../lib/format'
import { getQuote } from '../lib/market'

function Watchlist({ state, selected, onSelect, className }) {
  const [query, setQuery] = useState('')
  const text = query.trim().toLowerCase()
  const stocks = state.stocks.filter(({ symbol, name, sector }) =>
    `${symbol} ${name} ${sector}`.toLowerCase().includes(text),
  )

  return (
    <section
      aria-label="Watchlist"
      className={`flex max-h-72 min-h-0 flex-col bg-black lg:max-h-none ${className}`}
    >
      <div className="border-b border-neutral-800 p-3">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search stocks"
          aria-label="Search stocks"
          className="w-full rounded border border-neutral-700 bg-black px-3 py-2 placeholder:text-neutral-500"
        />
      </div>
      {stocks.length === 0 && (
        <p className="p-4 text-neutral-400">No stocks match your search.</p>
      )}
      <ul className="overflow-y-auto">
        {stocks.map(({ symbol, name }) => {
          const quote = getQuote(state.candles[symbol])
          return (
            <li key={symbol}>
              <button
                type="button"
                aria-pressed={symbol === selected}
                onClick={() => onSelect(symbol)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 border-b border-neutral-900 px-4 py-3 text-left hover:bg-neutral-900 aria-pressed:bg-neutral-800"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium text-neutral-100">
                    {symbol}
                  </span>
                  <span className="block truncate text-xs text-neutral-400">
                    {name}
                  </span>
                </span>
                <span className="shrink-0 text-right font-mono tabular-nums">
                  <span className="block">{formatPrice(quote.last)}</span>
                  <span
                    className={`block text-xs ${changeColor(quote.change)}`}
                  >
                    {formatPercent(quote.changePercent)}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default Watchlist
