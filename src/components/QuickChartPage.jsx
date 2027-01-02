import { useState } from 'react'
import { IconButton } from './Icon'
import ChartContainer from './StockChart/ChartContainer'

const SYMBOL = /^[A-Z0-9&-]{1,20}$/
const list = (symbols) => symbols.join(', ')

// Returns the new symbols in `text`, and a message about any left out.
function readSymbols(text, existing) {
  const entered = [...new Set(text.toUpperCase().split(/[\s,]+/).filter(Boolean))]
  const invalid = entered.filter((symbol) => !SYMBOL.test(symbol))
  const repeated = entered.filter((symbol) => existing.includes(symbol))
  const messages = []
  if (repeated.length > 0) messages.push(`Already in the list: ${list(repeated)}.`)
  if (invalid.length > 0) messages.push(`Not a valid symbol: ${list(invalid)}.`)
  return {
    added: entered.filter(
      (symbol) => !invalid.includes(symbol) && !repeated.includes(symbol),
    ),
    message: messages.join(' '),
  }
}

// Shows charts for symbols that are never saved. `state` is
// { symbols, loaded, loadCount } and lives in App, so the list survives a visit
// to another page but not a refresh.
function QuickChartPage({ state, onChange }) {
  const { symbols, loaded, loadCount } = state
  const [text, setText] = useState('')
  const [message, setMessage] = useState('')

  function add(event) {
    event.preventDefault()
    const result = readSymbols(text, symbols)
    onChange({ ...state, symbols: [...symbols, ...result.added] })
    setMessage(result.message)
    if (!result.message) setText('')
  }

  const remove = (symbol) =>
    onChange({
      ...state,
      symbols: symbols.filter((item) => item !== symbol),
      loaded: loaded === symbol ? null : loaded,
    })

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col md:flex-row">
      <section
        aria-label="Quick Chart Viewer"
        className="flex max-h-2/5 shrink-0 flex-col border-b border-neutral-800 md:max-h-none md:w-72 md:border-r md:border-b-0"
      >
        <div className="space-y-2 p-3">
          <h2 className="text-base font-medium text-white">Quick Chart Viewer</h2>
          <p className="text-xs text-neutral-400">
            View any NSE stock. This list isn’t saved and clears on refresh.
          </p>
          <form onSubmit={add} className="flex gap-2">
            <input
              aria-label="NSE symbols"
              placeholder="e.g. INFY, TCS"
              value={text}
              autoComplete="off"
              spellCheck="false"
              onChange={(event) => {
                setText(event.target.value)
                setMessage('')
              }}
              className="w-full min-w-0 rounded bg-neutral-900 px-2.5 py-1.5 text-white uppercase placeholder:normal-case"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="shrink-0 cursor-pointer rounded bg-neutral-200 px-3 font-medium text-black disabled:cursor-default disabled:opacity-40"
            >
              Add
            </button>
          </form>
          <p role="alert" className="text-xs break-words text-down empty:hidden">
            {message}
          </p>
        </div>

        {symbols.length === 0 ? (
          <p className="px-3 pb-3 text-neutral-400">No symbols yet.</p>
        ) : (
          <ul
            aria-label="Temporary symbols"
            className="min-h-0 flex-1 overflow-y-auto border-t border-neutral-900"
          >
            {symbols.map((symbol) => {
              const current = symbol === loaded
              return (
                <li
                  key={symbol}
                  aria-current={current || undefined}
                  className={`flex items-center gap-2 border-l-2 py-1.5 pr-2 pl-3 ${current ? 'border-up bg-neutral-800' : 'border-transparent hover:bg-neutral-900'}`}
                >
                  <span className="min-w-0 flex-1 truncate font-medium text-neutral-100">
                    {symbol}
                  </span>
                  <button
                    type="button"
                    aria-label={`Load Chart: ${symbol}`}
                    onClick={() =>
                      onChange({
                        ...state,
                        loaded: symbol,
                        // Loading the same symbol again starts it afresh.
                        loadCount: current ? loadCount + 1 : loadCount,
                      })
                    }
                    className="shrink-0 cursor-pointer rounded bg-neutral-900 px-2 py-1 text-xs text-neutral-200 ring-1 ring-neutral-700 hover:bg-neutral-700 hover:text-white"
                  >
                    Load Chart
                  </button>
                  <IconButton
                    icon="close"
                    label={`Remove ${symbol}`}
                    onClick={() => remove(symbol)}
                  />
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <div className="flex min-h-0 min-w-0 flex-1">
        {loaded ? (
          <ChartContainer key={loadCount} symbol={loaded} name={loaded} />
        ) : (
          <div className="grid flex-1 place-items-center p-6 text-center">
            <div className="space-y-1">
              <p className="font-medium text-white">No chart loaded</p>
              <p className="text-neutral-400">
                {symbols.length === 0
                  ? 'Add a symbol, then select Load Chart.'
                  : 'Select Load Chart next to a symbol.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default QuickChartPage
