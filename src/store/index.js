import { configureStore } from '@reduxjs/toolkit'
import stocks from './stockSlice.js'
import watchlist from './watchlistSlice.js'

export const store = configureStore({ reducer: { stocks, watchlist } })
