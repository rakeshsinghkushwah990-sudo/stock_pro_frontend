import { useEffect, useReducer } from 'react'
import { useSelector } from 'react-redux'
import { changeColor, formatChange, formatMoney } from '../lib/format'
import { getAvailableCash, getHoldings, initialState, reducer } from '../lib/terminal'
import Activity from './Activity'
import OrderBook from './OrderBook'
import OrderTicket from './OrderTicket'

function Figure({ label, value, className = 'text-neutral-100' }) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-neutral-400">{label}</dt>
      <dd className={`tabular-nums ${className}`}>{value}</dd>
    </div>
  )
}

// Stays mounted while closed, so open limit orders can still fill.
function PaperTrading({ open, symbol }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const quotes = useSelector((store) => store.stocks.quotes)
  const quote = state.quotes[symbol]

  useEffect(
    () => dispatch({ type: 'quotes', quotes, now: Date.now() }),
    [quotes],
  )

  if (!open) return null

  const holdings = getHoldings(state)
  const value = holdings.reduce((sum, holding) => sum + holding.value, 0)
  const profit =
    state.realised + holdings.reduce((sum, holding) => sum + holding.profit, 0)

  return (
    <aside
      aria-label="Paper trading"
      className="absolute inset-y-0 right-0 z-20 w-full max-w-xs overflow-y-auto border-l border-neutral-800 bg-black lg:static lg:shrink-0"
    >
      <dl className="space-y-1.5 border-b border-neutral-800 p-4 text-xs">
        <Figure label="Account value" value={formatMoney(state.cash + value)} />
        <Figure
          label="Available cash"
          value={formatMoney(getAvailableCash(state))}
        />
        <Figure
          label="Total P&L"
          value={formatChange(profit)}
          className={changeColor(profit)}
        />
      </dl>
      {quote ? (
        <div className="space-y-6 p-4">
          <OrderTicket
            key={symbol}
            state={state}
            symbol={symbol}
            quote={quote}
            onSubmit={(order) =>
              dispatch({ type: 'order', order, now: Date.now() })
            }
          />
          <OrderBook symbol={symbol} quote={quote} />
        </div>
      ) : (
        <p className="p-4 text-neutral-400">Waiting for prices…</p>
      )}
      <Activity
        state={state}
        onCancel={(id) => dispatch({ type: 'cancel', id })}
      />
    </aside>
  )
}

export default PaperTrading
