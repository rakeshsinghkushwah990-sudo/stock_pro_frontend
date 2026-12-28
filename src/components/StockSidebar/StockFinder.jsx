import { useId, useState } from 'react'
import { useSelector } from 'react-redux'
import { searchStocks } from '../../services/stockService'
import StockSearch from './StockSearch'

const MAX_RESULTS = 8

// The search box in the top bar, which opens the chosen stock.
function StockFinder({ onSelect }) {
  const id = useId()
  const items = useSelector((state) => state.stocks.items)
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const results = query.trim()
    ? searchStocks(items, query).slice(0, MAX_RESULTS)
    : []
  const expanded = open && query.trim() !== ''

  function choose(symbol) {
    onSelect(symbol)
    setQuery('')
    setOpen(false)
  }

  function handleKey(event) {
    if (event.key === 'Escape') setOpen(false)
    if (!expanded || results.length === 0) return
    if (event.key === 'Enter') {
      choose(results[index].symbol)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setIndex((index + step + results.length) % results.length)
    }
  }

  return (
    <div className="relative w-full max-w-sm">
      <StockSearch
        label="Search stocks"
        value={query}
        onChange={(value) => {
          setQuery(value)
          setIndex(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKey}
        role="combobox"
        autoComplete="off"
        aria-expanded={expanded}
        aria-controls={id}
        aria-activedescendant={
          expanded && results.length ? `${id}-${index}` : undefined
        }
      />
      {expanded && (
        <ul
          id={id}
          role="listbox"
          aria-label="Matching stocks"
          className="absolute inset-x-0 top-full z-40 mt-1 rounded border border-neutral-700 bg-neutral-950 py-1"
        >
          {results.map(({ symbol, name }, i) => (
            <li
              key={symbol}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === index}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(symbol)}
              className="flex cursor-pointer gap-3 px-3 py-1.5 hover:bg-neutral-800 aria-selected:bg-neutral-800"
            >
              <span className="font-medium text-white">{symbol}</span>
              <span className="truncate text-neutral-400">{name}</span>
            </li>
          ))}
          {results.length === 0 && (
            <li className="px-3 py-1.5 text-neutral-400">No matching stocks</li>
          )}
        </ul>
      )}
    </div>
  )
}

export default StockFinder
