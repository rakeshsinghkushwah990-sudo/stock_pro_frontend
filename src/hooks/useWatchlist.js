import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  addToWatchlist,
  loadWatchlist,
  removalAsked,
  selectWatchedSymbols,
} from '../store/watchlistSlice'

export function useWatchlist() {
  const dispatch = useDispatch()
  const { items, status, error } = useSelector((state) => state.watchlist)
  const symbols = useSelector(selectWatchedSymbols)

  const reload = useCallback(() => dispatch(loadWatchlist()), [dispatch])
  // Resolves to whether the stock was added. If not, `error` says why.
  const add = useCallback(
    async (symbol) =>
      addToWatchlist.fulfilled.match(await dispatch(addToWatchlist(symbol))),
    [dispatch],
  )
  // Opens RemoveStockDialog, which removes the stock once confirmed.
  const remove = useCallback(
    (symbol) => dispatch(removalAsked(symbol)),
    [dispatch],
  )
  const toggle = useCallback(
    (symbol) => (symbols.includes(symbol) ? remove(symbol) : add(symbol)),
    [symbols, add, remove],
  )
  return { items, symbols, status, error, reload, add, remove, toggle }
}
