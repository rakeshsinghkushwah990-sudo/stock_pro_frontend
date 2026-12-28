import { changeColor, formatChange, formatMoney } from '../lib/format'
import { getAvailableCash, getHoldings } from '../lib/terminal'

function Figure({ label, value, className = 'text-neutral-100' }) {
  return (
    <div>
      <dt className="text-xs text-neutral-400">{label}</dt>
      <dd className={`font-mono tabular-nums ${className}`}>{value}</dd>
    </div>
  )
}

function Header({ state }) {
  const holdings = getHoldings(state)
  const value = holdings.reduce((sum, holding) => sum + holding.value, 0)
  const open = holdings.reduce((sum, holding) => sum + holding.profit, 0)
  const profit = state.realised + open

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-neutral-800 px-4 py-3">
      <div>
        <h1 className="text-base font-semibold text-white">Stock Pro</h1>
        <p className="text-xs text-amber-400">
          Paper trading with simulated prices
        </p>
      </div>
      <dl className="flex flex-wrap gap-x-8 gap-y-2">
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
    </header>
  )
}

export default Header
