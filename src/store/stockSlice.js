import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { fetchStockPrice, fetchStocks } from '../services/stockService.js'

export const loadStocks = createAsyncThunk(
  'stocks/load',
  fetchStocks,
  { condition: (_, { getState }) => getState().stocks.status !== 'loading' },
)

// Loads prices two at a time, because Breeze limits requests per minute.
const PARALLEL = 2
export const loadQuotes = createAsyncThunk(
  'stocks/loadQuotes',
  async (symbols, { dispatch }) => {
    const queue = [...symbols]
    const work = async () => {
      while (queue.length > 0) {
        const symbol = queue.shift()
        try {
          const quote = await fetchStockPrice(symbol)
          dispatch(quotesReceived({ [symbol]: quote }))
        } catch (failure) {
          // Without a backend or a session, the others would fail too.
          if (!failure.status || failure.status === 503) queue.length = 0
        }
      }
    }
    await Promise.all(Array.from({ length: PARALLEL }, work))
  },
)

export const loadMissingQuotes = (symbols) => (dispatch, getState) => {
  const { quotes } = getState().stocks
  const missing = symbols.filter((symbol) => !quotes[symbol])
  if (missing.length > 0) dispatch(loadQuotes(missing))
}

const stockSlice = createSlice({
  name: 'stocks',
  initialState: {
    status: 'idle',
    items: [],
    quotes: {},
    selected: null,
    sessionCount: 0, // goes up when a new Breeze session is saved
  },
  reducers: {
    stockSelected(state, action) {
      state.selected = action.payload
    },
    quotesReceived(state, action) {
      Object.assign(state.quotes, action.payload)
    },
    sessionSaved(state) {
      state.sessionCount += 1
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadStocks.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(loadStocks.fulfilled, (state, { payload }) => {
        state.status = 'ready'
        state.items = payload
        state.selected ??= payload[0]?.symbol ?? null
      })
      .addCase(loadStocks.rejected, (state) => {
        state.status = 'error'
      })
  },
})

export const { stockSelected, quotesReceived, sessionSaved } = stockSlice.actions
export default stockSlice.reducer

export const selectQuote = (symbol) => (state) => state.stocks.quotes[symbol]
