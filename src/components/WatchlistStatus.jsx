import { useWatchlist } from '../hooks/useWatchlist'

// Says when the watchlist is loading or empty, or what went wrong.
function WatchlistStatus({ empty }) {
  const { items, status, error, reload } = useWatchlist()
  const failed = status === 'error'

  return (
    <>
      {error && (
        <p role="alert" className="px-3 py-2 text-xs text-down">
          {error}{' '}
          {failed && (
            <button
              type="button"
              onClick={reload}
              className="cursor-pointer text-white underline"
            >
              Try again
            </button>
          )}
        </p>
      )}
      {items.length === 0 && !failed && (
        <p role="status" className="px-3 py-2 text-neutral-400">
          {status === 'ready' ? empty : 'Loading watchlist…'}
        </p>
      )}
    </>
  )
}

export default WatchlistStatus
