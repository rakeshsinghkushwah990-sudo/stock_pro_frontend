import { request } from './backend.js'

const toItem = ({ symbol, company_name, added_at }) => ({
  symbol,
  name: company_name,
  addedAt: added_at,
})

// Newest first.
export async function fetchWatchlist() {
  return (await request('/watchlist')).map(toItem)
}

// The stock must be in the stock list. The backend sets the added date.
export async function addWatchlistStock(symbol) {
  return toItem(
    await request('/watchlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symbol }),
    }),
  )
}

export async function removeWatchlistStock(symbol) {
  try {
    await request(`/watchlist/${encodeURIComponent(symbol)}`, {
      method: 'DELETE',
    })
  } catch (failure) {
    // Not found means it was already removed, perhaps on another device.
    if (failure.status !== 404) throw failure
  }
}
