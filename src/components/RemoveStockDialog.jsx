import { useDispatch, useSelector } from 'react-redux'
import { removalClosed, removeFromWatchlist } from '../store/watchlistSlice'
import ConfirmDialog from './ConfirmDialog'

function RemoveStockDialog() {
  const dispatch = useDispatch()
  const symbol = useSelector((state) => state.watchlist.removing)
  if (!symbol) return null

  return (
    <ConfirmDialog
      title="Remove stock"
      action="Remove"
      onConfirm={() => dispatch(removeFromWatchlist(symbol))}
      onClose={() => dispatch(removalClosed())}
    >
      Remove <strong className="text-white">{symbol}</strong> from the
      watchlist? Its added date will be lost.
    </ConfirmDialog>
  )
}

export default RemoveStockDialog
