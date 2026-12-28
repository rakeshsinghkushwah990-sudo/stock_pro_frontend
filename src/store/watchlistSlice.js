import {
  createAsyncThunk,
  createSelector,
  createSlice,
} from '@reduxjs/toolkit'
import {
  addWatchlistStock,
  fetchWatchlist,
  removeWatchlistStock,
} from '../services/watchlistService.js'

export const loadWatchlist = createAsyncThunk(
  'watchlist/load',
  fetchWatchlist,
  { condition: (_, { getState }) => getState().watchlist.status !== 'loading' },
)

// Ignores a second click while the first is still being saved.
const notSaving = {
  condition: (symbol, { getState }) => !getState().watchlist.saving[symbol],
}
export const addToWatchlist = createAsyncThunk(
  'watchlist/add',
  async (symbol, { dispatch }) => {
    try {
      return await addWatchlistStock(symbol)
    } catch (failure) {
      // Already there, so the list shown here is out of date.
      if (failure.status === 409) dispatch(loadWatchlist())
      throw failure
    }
  },
  notSaving,
)
export const removeFromWatchlist = createAsyncThunk(
  'watchlist/remove',
  removeWatchlistStock,
  notSaving,
)

const isChange = (kind) => (action) =>
  [addToWatchlist, removeFromWatchlist].some((thunk) =>
    thunk[kind].match(action),
  )

const watchlistSlice = createSlice({
  name: 'watchlist',
  initialState: {
    status: 'idle',
    items: [], // { symbol, name, addedAt }, newest first
    saving: {}, // symbol -> true while it's being added or removed
    error: null, // why the last load, add or remove failed
    removing: null, // the symbol that RemoveStockDialog is asking about
  },
  reducers: {
    removalAsked(state, { payload }) {
      state.removing = payload
    },
    removalClosed(state) {
      state.removing = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadWatchlist.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadWatchlist.fulfilled, (state, { payload }) => {
        state.status = 'ready'
        state.items = payload
      })
      .addCase(loadWatchlist.rejected, (state, { error }) => {
        state.status = 'error'
        state.error = error.message
      })
      .addCase(addToWatchlist.fulfilled, (state, { payload }) => {
        state.items = [
          payload,
          ...state.items.filter(({ symbol }) => symbol !== payload.symbol),
        ]
      })
      .addCase(removeFromWatchlist.fulfilled, (state, { meta }) => {
        state.items = state.items.filter(({ symbol }) => symbol !== meta.arg)
      })
      .addMatcher(isChange('pending'), (state, { meta }) => {
        state.saving[meta.arg] = true
        state.error = null
      })
      .addMatcher(isChange('fulfilled'), (state, { meta }) => {
        delete state.saving[meta.arg]
      })
      .addMatcher(isChange('rejected'), (state, { meta, error }) => {
        if (meta.condition) return // never started
        delete state.saving[meta.arg]
        state.error = error.message
      })
  },
})

export const { removalAsked, removalClosed } = watchlistSlice.actions
export default watchlistSlice.reducer

export const selectWatchedSymbols = createSelector(
  (state) => state.watchlist.items,
  (items) => items.map(({ symbol }) => symbol),
)

// The stock list's name for a stock, or else the watchlist's.
export const selectStockName = (symbol) => (state) =>
  [...state.stocks.items, ...state.watchlist.items].find(
    (item) => item.symbol === symbol,
  )?.name ?? symbol
