import { useSyncExternalStore } from 'react'

// The page is kept in the address after #, so links, refresh and Back all work
// without a server that knows about each page.
const PAGES = {
  '#/quick-chart': 'quick',
  '#/watchlist': 'watchlist',
  '#/alerts': 'alerts',
}

function subscribe(listener) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

export const usePage = () =>
  useSyncExternalStore(subscribe, () => PAGES[window.location.hash] ?? 'chart')

export function openChart() {
  window.location.hash = '#/'
}
