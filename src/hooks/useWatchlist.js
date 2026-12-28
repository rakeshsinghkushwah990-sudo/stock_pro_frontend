import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  selectActiveWatchlist,
  symbolToggled,
  watchlistCreated,
  watchlistDeleted,
  watchlistRenamed,
  watchlistSelected,
} from '../store/watchlistSlice'

export function useWatchlist() {
  const dispatch = useDispatch()
  const toggle = useCallback(
    (symbol) => dispatch(symbolToggled(symbol)),
    [dispatch],
  )
  return {
    lists: useSelector((state) => state.watchlists.lists),
    active: useSelector(selectActiveWatchlist),
    toggle,
    create: (name) => dispatch(watchlistCreated(name)),
    rename: (name) => dispatch(watchlistRenamed(name)),
    remove: () => dispatch(watchlistDeleted()),
    select: (id) => dispatch(watchlistSelected(id)),
  }
}
