import { useEffect, useReducer, useState } from 'react'
import { fetchStocks } from './api'
import Activity from './components/Activity'
import ChartPanel from './components/ChartPanel'
import Header from './components/Header'
import OrderBook from './components/OrderBook'
import OrderTicket from './components/OrderTicket'
import Watchlist from './components/Watchlist'
import { getQuote } from './lib/market'
import { initialState, reducer } from './lib/terminal'

function App() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchStocks(controller.signal)
      .then((stocks) => {
        dispatch({ type: 'loaded', stocks, now: Date.now() })
        setSelected(stocks[0]?.symbol ?? null)
        setStatus('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error')
      })

    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    if (status !== 'ready') return
    const timer = setInterval(() => {
      dispatch({ type: 'tick', now: Date.now(), seed: Math.random() })
    }, 1000)
    return () => clearInterval(timer)
  }, [status])

  function retry() {
    setStatus('loading')
    setAttempt((n) => n + 1)
  }

  const stock = state.stocks.find(({ symbol }) => symbol === selected)

  if (!stock) {
    return (
      <main className="grid min-h-dvh place-items-center bg-black p-6 text-center text-sm text-neutral-400">
        {status === 'loading' && (
          <p role="status">
            Loading stocks… The first load can take up to a minute.
          </p>
        )}
        {status === 'ready' && <p>No stocks yet. Add one through the API.</p>}
        {status === 'error' && (
          <div role="alert">
            <p>Couldn’t load the stocks.</p>
            <button
              type="button"
              onClick={retry}
              className="mt-4 cursor-pointer rounded bg-neutral-100 px-4 py-2 font-medium text-black hover:bg-white"
            >
              Try again
            </button>
          </div>
        )}
      </main>
    )
  }

  const candles = state.candles[stock.symbol]
  const quote = getQuote(candles)

  return (
    <div className="flex min-h-dvh flex-col bg-black text-sm text-neutral-200 lg:h-dvh">
      <Header state={state} />
      <main className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] gap-px bg-neutral-800 lg:grid-cols-[240px_minmax(0,1fr)_280px] lg:grid-rows-[minmax(0,1fr)_220px]">
        <Watchlist
          className="lg:row-span-2"
          state={state}
          selected={stock.symbol}
          onSelect={setSelected}
        />
        <ChartPanel stock={stock} candles={candles} quote={quote} />
        <div className="flex min-h-0 flex-col gap-px lg:row-span-2 lg:overflow-y-auto">
          <OrderTicket
            key={stock.symbol}
            state={state}
            symbol={stock.symbol}
            quote={quote}
            onSubmit={(order) =>
              dispatch({ type: 'order', order, now: Date.now() })
            }
          />
          <OrderBook symbol={stock.symbol} quote={quote} />
        </div>
        <Activity
          state={state}
          onCancel={(id) => dispatch({ type: 'cancel', id })}
        />
      </main>
    </div>
  )
}

export default App
