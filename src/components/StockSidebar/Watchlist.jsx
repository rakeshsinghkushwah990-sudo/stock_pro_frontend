import { useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { useWatchlist } from '../../hooks/useWatchlist'
import { searchStocks } from '../../services/stockService'
import { IconButton } from '../Icon'
import StockRow from './StockRow'
import StockSearch from './StockSearch'

function NameForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [name, setName] = useState(initial)
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (name.trim()) onSubmit(name.trim())
      }}
      className="flex gap-2 px-3 pb-2"
    >
      <input
        autoFocus
        value={name}
        maxLength={30}
        aria-label="Watchlist name"
        placeholder="Watchlist name"
        onChange={(event) => setName(event.target.value)}
        onKeyDown={(event) => event.key === 'Escape' && onCancel()}
        className="w-full min-w-0 rounded bg-neutral-900 px-2.5 py-1.5"
      />
      <button
        type="submit"
        disabled={!name.trim()}
        className="cursor-pointer rounded bg-neutral-200 px-2.5 font-medium text-black disabled:opacity-40"
      >
        {submitLabel}
      </button>
      <IconButton icon="close" label="Cancel" onClick={onCancel} />
    </form>
  )
}

function Watchlist({ selected, onSelect }) {
  const { lists, active, toggle, create, rename, remove, select } =
    useWatchlist()
  const items = useSelector((state) => state.stocks.items)
  const [query, setQuery] = useState('')
  const [form, setForm] = useState(null) // 'create', 'rename' or null

  const stocks = useMemo(() => {
    const names = new Map(items.map(({ symbol, name }) => [symbol, name]))
    const watched = active.symbols.map((symbol) => ({
      symbol,
      name: names.get(symbol) ?? symbol,
    }))
    return searchStocks(watched, query)
  }, [items, active.symbols, query])

  function submit(name) {
    if (form === 'create') create(name)
    else rename(name)
    setForm(null)
    setQuery('')
  }

  function confirmRemove() {
    const count = active.symbols.length
    if (count === 0 || window.confirm(`Delete “${active.name}”?`)) remove()
  }

  return (
    <section
      aria-label="Watchlist"
      className="flex min-h-0 flex-[2] flex-col"
    >
      <div className="flex items-center gap-1 px-3 py-2">
        <select
          aria-label="Watchlist"
          value={active.id}
          onChange={(event) => {
            select(event.target.value)
            setForm(null)
            setQuery('')
          }}
          className="mr-auto min-w-0 cursor-pointer truncate rounded bg-black py-1 font-medium text-white"
        >
          {lists.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <IconButton
          icon="plus"
          label="New watchlist"
          onClick={() => setForm('create')}
        />
        <IconButton
          icon="edit"
          label="Rename watchlist"
          onClick={() => setForm('rename')}
        />
        <IconButton
          icon="trash"
          label="Delete watchlist"
          disabled={lists.length === 1}
          onClick={confirmRemove}
        />
      </div>

      {form && (
        <NameForm
          key={form}
          initial={form === 'rename' ? active.name : ''}
          submitLabel={form === 'rename' ? 'Rename' : 'Create'}
          onSubmit={submit}
          onCancel={() => setForm(null)}
        />
      )}

      {active.symbols.length > 0 && (
        <div className="px-3 pb-2">
          <StockSearch
            label="Search this watchlist"
            value={query}
            onChange={setQuery}
          />
        </div>
      )}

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
                  listName={active.name}
                  onSelect={onSelect}
                  onToggle={toggle}
                />
              ))}
            </tbody>
          </table>
        )}
        {active.symbols.length === 0 && (
          <p className="px-3 py-2 text-neutral-400">
            No stocks here yet. Select ☆ next to a stock to add it.
          </p>
        )}
        {active.symbols.length > 0 && stocks.length === 0 && (
          <p className="px-3 py-2 text-neutral-400">
            No stocks match “{query}”.
          </p>
        )}
      </div>
    </section>
  )
}

export default Watchlist
