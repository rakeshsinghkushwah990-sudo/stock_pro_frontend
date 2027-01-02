import { configureStore } from '@reduxjs/toolkit'
import alerts from './alertSlice.js'
import stocks from './stockSlice.js'
import watchlist from './watchlistSlice.js'

export const store = configureStore({ reducer: { alerts, stocks, watchlist } })
