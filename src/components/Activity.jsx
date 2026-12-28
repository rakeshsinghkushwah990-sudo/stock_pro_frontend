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
  if (rows.length === 0) return <p className="p-4 text-neutral-400">{empty}</p>
  return (
    <table className="w-full text-xs whitespace-nowrap">
      <thead className="sticky top-0 bg-black text-neutral-400">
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
      <tbody className="font-mono tabular-nums">
        {rows.map(({ id, cells }) => (
          <tr key={id} className="border-t border-neutral-900">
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
      className="flex min-h-48 min-w-0 flex-col bg-black lg:min-h-0"
    >
      <div
        role="group"
        aria-label="Show"
        className="flex gap-1 border-b border-neutral-800 px-2"
      >
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === tab}
            onClick={() => setTab(id)}
            className="cursor-pointer border-b-2 border-transparent px-2 py-2.5 text-xs text-neutral-400 hover:text-white aria-pressed:border-white aria-pressed:text-white"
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
                  className="cursor-pointer font-sans text-neutral-200 underline underline-offset-2 hover:text-white"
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
