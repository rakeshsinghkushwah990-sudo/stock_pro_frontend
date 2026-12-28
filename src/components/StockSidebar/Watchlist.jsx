import { useState } from 'react'
import { useWatchlist } from '../../hooks/useWatchlist'
import { searchStocks } from '../../services/stockService'
import StockRow from './StockRow'
import StockSearch from './StockSearch'
import WatchlistStatus from '../WatchlistStatus'

// The compact list beside the chart. WatchlistPage shows the full one.
function Watchlist({ selected, onSelect }) {
  const { items, toggle } = useWatchlist()
  const [query, setQuery] = useState('')
  const stocks = searchStocks(items, query)

  return (
    <section aria-label="Watchlist" className="flex min-h-0 flex-[2] flex-col">
      <h2 className="px-3 py-2 font-medium text-white">Watchlist</h2>
      {items.length > 0 && (
        <div className="px-3 pb-2">
          <StockSearch
            label="Search the watchlist"
            value={query}
            onChange={setQuery}
          />
        </div>
      )}
      <WatchlistStatus empty="No stocks here yet. Select ☆ next to a stock to add it." />

      <div className="min-h-0 flex-1 overflow-y-auto">
        {stocks.length > 0 && (
          <table className="w-full table-fixed text-xs tabular-nums">
            <thead className="sticky top-0 bg-black text-neutral-400">
              <tr>
                <th className="py-1.5 pl-3 text-left font-normal">Symbol</th>
                <th className="pl-2 text-right font-normal">LTP</th>
                <th className="pl-2 text-right font-normal">Change %</th>
                <th className="w-8">
                  <span className="sr-only">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {stocks.map(({ symbol, name }) => (
                <StockRow
                  key={symbol}
                  watched
                  symbol={symbol}
                  name={name}
                  selected={symbol === selected}
                  onSelect={onSelect}
                  onToggle={toggle}
                />
              ))}
            </tbody>
          </table>
        )}
        {items.length > 0 && stocks.length === 0 && (
          <p className="px-3 py-2 text-neutral-400">
            No stocks match “{query}”.
          </p>
        )}
      </div>
    </section>
  )
}

export default Watchlist
