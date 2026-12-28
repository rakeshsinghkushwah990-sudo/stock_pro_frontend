import { useDispatch, useSelector } from 'react-redux'
import { removalClosed, removeFromWatchlist } from '../store/watchlistSlice'
import Dialog from './Dialog'

function RemoveStockDialog() {
  const dispatch = useDispatch()
  const symbol = useSelector((state) => state.watchlist.removing)
  if (!symbol) return null

  const close = () => dispatch(removalClosed())

  return (
    <Dialog title="Remove stock" onClose={close}>
      <p>
        Remove <strong className="text-white">{symbol}</strong> from the
        watchlist? Its added date will be lost.
      </p>
      <div className="flex justify-end gap-2 pt-4">
        <button
          type="button"
          data-autofocus
          onClick={close}
          className="cursor-pointer rounded px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            dispatch(removeFromWatchlist(symbol))
            close()
          }}
          className="cursor-pointer rounded bg-down px-3 py-1.5 text-xs font-medium text-black hover:brightness-110"
        >
          Remove
        </button>
      </div>
    </Dialog>
  )
}

export default RemoveStockDialog
