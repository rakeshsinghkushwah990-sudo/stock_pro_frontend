import { useState } from 'react'
import { shallowEqual, useDispatch, useSelector } from 'react-redux'
import { useWatchlist } from '../../hooks/useWatchlist'
import { searchStocks } from '../../services/stockService'
import { loadStocks } from '../../store/stockSlice'
import AddStockDialog from '../AddStockDialog'
import { IconButton } from '../Icon'
import StockRow from './StockRow'
import StockSearch from './StockSearch'

const NEXT_DIRECTION = { none: 'descending', descending: 'ascending' }

function SortHeader({ label, field, sort, onSort }) {
  const direction = sort.field === field ? sort.direction : 'none'
  return (
    <th aria-sort={direction} className="w-19 py-1.5 pl-2 text-right font-normal">
      <button
        type="button"
        onClick={() =>
          onSort({ field, direction: NEXT_DIRECTION[direction] ?? 'none' })
        }
        className={`cursor-pointer whitespace-nowrap hover:text-white ${direction === 'none' ? '' : 'text-white'}`}
      >
        {label}
        {direction === 'descending' && ' ↓'}
        {direction === 'ascending' && ' ↑'}
      </button>
    </th>
  )
}

function StockList({ selected, onSelect }) {
  const dispatch = useDispatch()
  const { symbols: watched, toggle } = useWatchlist()
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const [sort, setSort] = useState({ field: null, direction: 'none' })
  const status = useSelector((state) => state.stocks.status)
  const total = useSelector((state) => state.stocks.items.length)

  const stocks = useSelector(({ stocks: { items, quotes } }) => {
    const found = searchStocks(items, query)
    if (sort.direction === 'none') return found
    const order = sort.direction === 'ascending' ? 1 : -1
    const value = ({ symbol }) => quotes[symbol]?.[sort.field] ?? -Infinity
    return [...found].sort((a, b) => (value(a) - value(b)) * order)
  }, shallowEqual)

  const retry = () => dispatch(loadStocks())

  return (
    <section
      aria-label="Stock list"
      className="flex min-h-0 flex-[3] flex-col border-b border-neutral-800"
    >
      <div className="flex items-center gap-3 px-3 py-2">
        <h2 className="shrink-0 font-medium text-white">Stocks</h2>
        <StockSearch
          label="Filter by symbol or company"
          value={query}
          onChange={setQuery}
        />
        <IconButton
          icon="plus"
          label="Add stock"
          onClick={() => setAdding(true)}
        />
      </div>
      {adding && (
        <AddStockDialog
          onAdded={() => setQuery('')}
          onClose={() => setAdding(false)}
        />
      )}

      <div className="min-h-0 flex-1 overflow-y-auto">
        {stocks.length > 0 && (
          <table className="w-full table-fixed text-xs tabular-nums">
            <thead className="sticky top-0 bg-black text-neutral-400">
              <tr>
                <th className="w-26 py-1.5 pl-3 text-left font-normal">Symbol</th>
                <th className="hidden pl-2 text-left font-normal @sm:table-cell">
                  Company
                </th>
                <SortHeader
                  label="LTP"
                  field="last"
                  sort={sort}
                  onSort={setSort}
                />
                <th className="hidden w-16 pl-2 text-right font-normal @xs:table-cell">
                  Change
                </th>
                <SortHeader
                  label="Change %"
                  field="changePercent"
                  sort={sort}
                  onSort={setSort}
                />
                <th className="w-8">
                  <span className="sr-only">Watchlist</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {stocks.map(({ symbol, name }) => (
                <StockRow
                  key={symbol}
                  detailed
                  symbol={symbol}
                  name={name}
                  selected={symbol === selected}
                  watched={watched.includes(symbol)}
                  onSelect={onSelect}
                  onToggle={toggle}
                />
              ))}
            </tbody>
          </table>
        )}
        {status === 'loading' && total === 0 && (
          <p role="status" className="p-3 text-neutral-400">
            Loading stocks… The first load can take up to a minute.
          </p>
        )}
        {status === 'error' && total === 0 && (
          <div role="alert" className="p-3 text-neutral-400">
            Couldn’t load the stocks.{' '}
            <button
              type="button"
              onClick={retry}
              className="cursor-pointer text-white underline"
            >
              Try again
            </button>
          </div>
        )}
        {status === 'ready' && total === 0 && (
          <p className="p-3 text-neutral-400">No stocks yet. Select + to add one.</p>
        )}
        {total > 0 && stocks.length === 0 && (
          <p className="p-3 text-neutral-400">No stocks match “{query}”.</p>
        )}
      </div>

      {total > 0 && (
        <p className="border-t border-neutral-900 px-3 py-1.5 text-xs text-neutral-400">
          {total} {total === 1 ? 'stock' : 'stocks'}
        </p>
      )}
    </section>
  )
}

export default StockList
