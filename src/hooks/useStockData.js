import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  loadMissingQuotes,
  loadQuotes,
  loadStocks,
  selectQuote,
  stockSelected,
} from '../store/stockSlice'
import {
  loadWatchlist,
  selectStockName,
  selectWatchedSymbols,
} from '../store/watchlistSlice'
import { isOutdated, now } from '../utils/chartHelpers'

const ALL_EVERY = 5 * 60 // seconds
const SELECTED_EVERY = 30

// Loads the stock list and watchlist once. While the market is open, refreshes the selected
// stock's price often and the others less often.
export function useStockLoader() {
  const dispatch = useDispatch()
  const items = useSelector((state) => state.stocks.items)
  const selected = useSelector((state) => state.stocks.selected)
  const sessionCount = useSelector((state) => state.stocks.sessionCount)
  const watched = useSelector(selectWatchedSymbols)
  // Everything with a price on screen, starting with the selected stock. A
  // watchlist can hold stocks that are no longer in the API's list.
  const symbols = useMemo(
    () => [
      ...new Set([
        ...(selected ? [selected] : []),
        ...items.map(({ symbol }) => symbol),
        ...watched,
      ]),
    ],
    [items, selected, watched],
  )
  const symbolsRef = useRef(symbols)

  useEffect(() => {
    dispatch(loadStocks())
    dispatch(loadWatchlist())
  }, [dispatch])

  // This effect must stay above the ones that read symbolsRef.
  useEffect(() => {
    symbolsRef.current = symbols
    dispatch(loadMissingQuotes(symbols))
  }, [dispatch, symbols])

  useEffect(() => {
    if (!selected) return
    let updatedAt = now()
    const timer = setInterval(() => {
      if (!isOutdated(updatedAt, SELECTED_EVERY)) return
      updatedAt = now()
      dispatch(loadQuotes([selected]))
    }, 15000)
    return () => clearInterval(timer)
  }, [dispatch, selected])

  useEffect(() => {
    let updatedAt = now()
    // With a new Breeze session, prices that failed before can load.
    if (sessionCount > 0) dispatch(loadQuotes(symbolsRef.current))
    const timer = setInterval(() => {
      if (!isOutdated(updatedAt, ALL_EVERY)) return
      updatedAt = now()
      dispatch(loadQuotes(symbolsRef.current))
    }, 15000)
    return () => clearInterval(timer)
  }, [dispatch, sessionCount])
}

export function useSelectedStock() {
  const dispatch = useDispatch()
  const symbol = useSelector((state) => state.stocks.selected)
  const name = useSelector(selectStockName(symbol))
  const quote = useSelector(selectQuote(symbol))
  const select = useCallback(
    (next) => dispatch(stockSelected(next)),
    [dispatch],
  )
  return { symbol, name, quote, select }
}
