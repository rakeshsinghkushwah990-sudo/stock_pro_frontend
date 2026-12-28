import { createSlice, nanoid } from '@reduxjs/toolkit'
import { readStorage, writeStorage } from '../lib/storage.js'

const STORAGE_KEY = 'stock-pro:watchlists'

const createList = (name) => ({ id: nanoid(), name, symbols: [] })

function loadWatchlists() {
  const saved = readStorage(STORAGE_KEY)
  const lists = Array.isArray(saved?.lists)
    ? saved.lists.filter(
        (list) =>
          list?.id && typeof list.name === 'string' && Array.isArray(list.symbols),
      )
    : []
  if (lists.length === 0) lists.push(createList('My watchlist'))
  const active = lists.find(({ id }) => id === saved?.activeId) ?? lists[0]
  return { lists, activeId: active.id }
}

export const saveWatchlists = (state) => writeStorage(STORAGE_KEY, state)

const getActive = (state) => state.lists.find(({ id }) => id === state.activeId)

const watchlistSlice = createSlice({
  name: 'watchlists',
  initialState: loadWatchlists,
  reducers: {
    watchlistCreated(state, action) {
      const list = createList(action.payload)
      state.lists.push(list)
      state.activeId = list.id
    },
    watchlistRenamed(state, action) {
      getActive(state).name = action.payload
    },
    watchlistDeleted(state) {
      if (state.lists.length === 1) return
      state.lists = state.lists.filter(({ id }) => id !== state.activeId)
      state.activeId = state.lists[0].id
    },
    watchlistSelected(state, action) {
      state.activeId = action.payload
    },
    // Adds the stock to the active watchlist, or removes it if it's there.
    symbolToggled(state, action) {
      const list = getActive(state)
      const index = list.symbols.indexOf(action.payload)
      if (index < 0) list.symbols.push(action.payload)
      else list.symbols.splice(index, 1)
    },
  },
})

export const {
  watchlistCreated,
  watchlistRenamed,
  watchlistDeleted,
  watchlistSelected,
  symbolToggled,
} = watchlistSlice.actions
export default watchlistSlice.reducer

export const selectActiveWatchlist = (state) => getActive(state.watchlists)
