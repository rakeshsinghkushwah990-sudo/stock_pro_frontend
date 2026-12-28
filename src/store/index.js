import { configureStore } from '@reduxjs/toolkit'
import stocks from './stockSlice.js'
import watchlists, { saveWatchlists } from './watchlistSlice.js'

export const store = configureStore({ reducer: { stocks, watchlists } })

let saved = store.getState().watchlists
store.subscribe(() => {
  const { watchlists: current } = store.getState()
  if (current === saved) return
  saved = current
  saveWatchlists(current)
})
