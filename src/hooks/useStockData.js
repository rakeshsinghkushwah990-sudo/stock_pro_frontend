import { useCallback, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  loadMissingQuotes,
  loadQuotes,
  loadStocks,
  selectQuote,
  stockSelected,
} from '../store/stockSlice'
import { selectActiveWatchlist } from '../store/watchlistSlice'
import { isOutdated, now } from '../utils/chartHelpers'

const ALL_EVERY = 5 * 60 // seconds
const SELECTED_EVERY = 30

// Loads the stock list once. While the market is open, refreshes the selected
// stock's price often and the others less often.
export function useStockLoader() {
  const dispatch = useDispatch()
  const items = useSelector((state) => state.stocks.items)
  const selected = useSelector((state) => state.stocks.selected)
  const sessionCount = useSelector((state) => state.stocks.sessionCount)
  const watched = useSelector(selectActiveWatchlist).symbols
  const selectedRef = useRef(selected)
  const watchedRef = useRef(watched)

  useEffect(() => {
    dispatch(loadStocks())
  }, [dispatch])

  // A watchlist can hold stocks that are no longer in the API's list.
  useEffect(() => {
    watchedRef.current = watched
    dispatch(loadMissingQuotes(watched))
  }, [dispatch, watched, sessionCount])

  // This effect must stay above the next one, which reads selectedRef.
  useEffect(() => {
    selectedRef.current = selected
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
    if (items.length === 0) return
    const load = () => {
      // The selected stock first, since it's the one being looked at.
      const symbols = new Set([
        selectedRef.current,
        ...items.map(({ symbol }) => symbol),
        ...watchedRef.current,
      ])
      dispatch(loadQuotes([...symbols]))
      return now()
    }
    let updatedAt = load()
    const timer = setInterval(() => {
      if (isOutdated(updatedAt, ALL_EVERY)) updatedAt = load()
    }, 15000)
    return () => clearInterval(timer)
  }, [dispatch, items, sessionCount])
}

export function useSelectedStock() {
  const dispatch = useDispatch()
  const symbol = useSelector((state) => state.stocks.selected)
  const stock = useSelector((state) =>
    state.stocks.items.find((item) => item.symbol === symbol),
  )
  const quote = useSelector(selectQuote(symbol))
  const select = useCallback(
    (next) => dispatch(stockSelected(next)),
    [dispatch],
  )
  return { symbol, name: stock?.name ?? symbol, quote, select }
}
