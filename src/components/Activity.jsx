import { useState } from 'react'
import {
  changeColor,
  formatChange,
  formatPrice,
  formatQuantity,
  formatTime,
} from '../lib/format'
import { getHoldings } from '../lib/terminal'

function Side({ side }) {
  return (
    <span className={side === 'buy' ? 'text-up' : 'text-down'}>
      {side === 'buy' ? 'Buy' : 'Sell'}
    </span>
  )
}

// The first column is left-aligned and the rest are right-aligned.
function Table({ columns, rows, empty }) {
  if (rows.length === 0) return <p className="px-4 py-3 text-neutral-400">{empty}</p>
  return (
    <table className="w-full whitespace-nowrap">
      <thead className="sticky top-0 bg-black text-xs text-neutral-400">
        <tr>
          {columns.map((column) => (
            <th
              key={column}
              className="px-4 py-2 text-right font-normal first:text-left"
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="tabular-nums">
        {rows.map(({ id, cells }) => (
          <tr key={id} className="hover:bg-neutral-950">
            {cells.map((cell, index) => (
              <td
                key={columns[index]}
                className="px-4 py-2 text-right first:text-left"
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Activity({ state, onCancel }) {
  const [tab, setTab] = useState('positions')
  const holdings = getHoldings(state)
  const tabs = [
    ['positions', `Positions (${holdings.length})`],
    ['orders', `Open orders (${state.openOrders.length})`],
    ['trades', `Trades (${state.trades.length})`],
  ]

  return (
    <section
      aria-label="Account activity"
      className="flex min-h-48 min-w-0 flex-col border-t border-neutral-800"
    >
      <div
        role="group"
        aria-label="Show"
        className="flex gap-5 px-4 pt-3 pb-1"
      >
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === tab}
            onClick={() => setTab(id)}
            className="cursor-pointer py-1 text-neutral-400 hover:text-white aria-pressed:font-medium aria-pressed:text-white"
          >
            {label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        {tab === 'positions' && (
          <Table
            empty="No positions. Buy a stock to open one."
            columns={['Symbol', 'Quantity', 'Average', 'Last', 'Value', 'P&L']}
            rows={holdings.map((holding) => ({
              id: holding.symbol,
              cells: [
                holding.symbol,
                formatQuantity(holding.quantity),
                formatPrice(holding.averagePrice),
                formatPrice(holding.last),
                formatPrice(holding.value),
                <span className={changeColor(holding.profit)}>
                  {formatChange(holding.profit)}
                </span>,
              ],
            }))}
          />
        )}
        {tab === 'orders' && (
          <Table
            empty="No open orders. Limit orders wait here until they fill."
            columns={['Symbol', 'Side', 'Quantity', 'Limit', 'Placed', 'Action']}
            rows={state.openOrders.map((order) => ({
              id: order.id,
              cells: [
                order.symbol,
                <Side side={order.side} />,
                formatQuantity(order.quantity),
                formatPrice(order.price),
                formatTime(order.time),
                <button
                  type="button"
                  onClick={() => onCancel(order.id)}
                  className="cursor-pointer text-neutral-200 underline underline-offset-2 hover:text-white"
                >
                  Cancel order
                </button>,
              ],
            }))}
          />
        )}
        {tab === 'trades' && (
          <Table
            empty="No trades yet."
            columns={['Symbol', 'Side', 'Quantity', 'Price', 'Time']}
            rows={state.trades.map((trade) => ({
              id: trade.id,
              cells: [
                trade.symbol,
                <Side side={trade.side} />,
                formatQuantity(trade.quantity),
                formatPrice(trade.price),
                formatTime(trade.time),
              ],
            }))}
          />
        )}
      </div>
    </section>
  )
}

export default Activity
