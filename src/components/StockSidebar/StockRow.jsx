import { memo } from 'react'
import { useSelector } from 'react-redux'
import {
  changeColor,
  formatChange,
  formatPercent,
  formatPrice,
} from '../../lib/format'
import { selectQuote } from '../../store/stockSlice'

// Company name and change only appear when `detailed` and there's room.
function StockRow({
  symbol,
  name,
  detailed = false,
  selected,
  watched,
  listName,
  onSelect,
  onToggle,
}) {
  const quote = useSelector(selectQuote(symbol))
  const color = quote && changeColor(quote.change)
  const action = watched ? `Remove from ${listName}` : `Add to ${listName}`

  return (
    <tr
      onClick={() => onSelect(symbol)}
      className={`cursor-pointer ${selected ? 'bg-neutral-800' : 'hover:bg-neutral-900'}`}
    >
      <td className="truncate py-1.5 pl-3">
        <button
          type="button"
          aria-pressed={selected}
          title={name}
          className="max-w-full cursor-pointer truncate align-bottom font-medium text-neutral-100"
        >
          {symbol}
        </button>
      </td>
      {detailed && (
        <td className="hidden truncate pl-2 text-neutral-400 @sm:table-cell">
          {name}
        </td>
      )}
      <td className="pl-2 text-right">{quote ? formatPrice(quote.last) : '–'}</td>
      {detailed && (
        <td className={`hidden pl-2 text-right @xs:table-cell ${color}`}>
          {quote ? formatChange(quote.change) : '–'}
        </td>
      )}
      <td className={`pl-2 text-right ${color}`}>
        {quote ? formatPercent(quote.changePercent) : '–'}
      </td>
      <td className="pr-1.5 text-right">
        <button
          type="button"
          aria-label={`${action}: ${symbol}`}
          title={action}
          onClick={(event) => {
            event.stopPropagation()
            onToggle(symbol)
          }}
          className={`cursor-pointer px-1.5 text-sm leading-none ${watched ? 'text-amber-400 hover:text-amber-200' : 'text-neutral-500 hover:text-white'}`}
        >
          {watched ? '★' : '☆'}
        </button>
      </td>
    </tr>
  )
}

export default memo(StockRow)
