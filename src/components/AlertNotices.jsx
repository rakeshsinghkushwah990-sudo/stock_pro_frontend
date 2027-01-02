import { useDispatch, useSelector } from 'react-redux'
import { formatPrice } from '../lib/format'
import { noticeDismissed } from '../store/alertSlice'
import { IconButton } from './Icon'

// Shows triggered alerts over any page until they're dismissed.
function AlertNotices({ onOpen }) {
  const dispatch = useDispatch()
  const notices = useSelector((state) => state.alerts.notices)

  return (
    <div
      role="alert"
      className="pointer-events-none fixed right-3 bottom-3 z-50 flex max-h-[60dvh] w-72 max-w-[calc(100vw-1.5rem)] flex-col gap-2 overflow-y-auto"
    >
      {notices.map(({ id, symbol, type, price }) => (
        <div
          key={id}
          className="pointer-events-auto flex items-start gap-2 rounded-lg border border-amber-400/60 bg-neutral-950 p-3"
        >
          <p className="min-w-0 flex-1">
            <button
              type="button"
              title={`Open the ${symbol} chart`}
              onClick={() => {
                dispatch(noticeDismissed(id))
                onOpen(symbol)
              }}
              className="cursor-pointer font-medium text-white underline"
            >
              {symbol}
            </button>{' '}
            {type === 'ABOVE' ? 'rose to' : 'fell to'} your alert price of{' '}
            {formatPrice(price)}
          </p>
          <IconButton
            icon="close"
            label="Dismiss"
            onClick={() => dispatch(noticeDismissed(id))}
          />
        </div>
      ))}
    </div>
  )
}

export default AlertNotices
