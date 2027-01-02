import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { formatDate, formatPrice, formatTime } from '../lib/format'
import {
  checkAlerts,
  createAlert,
  deleteAlert,
  loadAlerts,
  updateAlert,
} from '../store/alertSlice'
import { selectQuote } from '../store/stockSlice'
import AlertForm from './AlertForm'
import ConfirmDialog from './ConfirmDialog'
import Dialog from './Dialog'
import { IconButton } from './Icon'

const describe = ({ type, price }) =>
  `${type === 'ABOVE' ? 'Above' : 'Below'} ${formatPrice(price)}`

// The row's background, and the status text with its color.
function getStatus({ triggered, active, updatedAt }) {
  if (triggered) {
    const date = new Date(updatedAt)
    return {
      background: 'bg-red-900/45',
      color: 'text-red-300',
      text: `Triggered ${formatDate(date)}, ${formatTime(date)}`,
    }
  }
  return active
    ? {
        background: 'bg-green-900/45',
        color: 'text-green-300',
        text: 'Active',
      }
    : {
        background: 'bg-yellow-900/45',
        color: 'text-yellow-300',
        text: 'Paused',
      }
}

function Row({ alert, onOpen, onToggle, onEdit, onDelete }) {
  const quote = useSelector(selectQuote(alert.symbol))
  const what = `${alert.symbol} ${describe(alert).toLowerCase()}`
  const { background, color, text } = getStatus(alert)
  let action = 'Resume'
  if (alert.triggered) action = 'Use again'
  else if (alert.active) action = 'Pause'

  return (
    <tr className={`border-t-2 border-black text-neutral-100 ${background}`}>
      <td className="py-2 pl-3">
        <button
          type="button"
          title={`Open the ${alert.symbol} chart`}
          onClick={() => onOpen(alert.symbol)}
          className="cursor-pointer font-medium hover:underline"
        >
          {alert.symbol}
        </button>
      </td>
      <td className="py-2 pl-4">{describe(alert)}</td>
      <td className="py-2 pl-4 text-right">
        {quote ? formatPrice(quote.last) : '–'}
      </td>
      <td className={`py-2 pl-4 font-medium ${color}`}>{text}</td>
      <td className="py-2 pl-4 text-right">{formatDate(alert.createdAt)}</td>
      <td className="py-1 pr-3 pl-4">
        <div className="flex items-center justify-end gap-1 [&_button]:text-inherit [&_button:hover]:bg-black/40">
          <button
            type="button"
            aria-label={`${action}: ${what}`}
            onClick={() => onToggle(alert)}
            className="cursor-pointer rounded px-2 py-1 text-xs"
          >
            {action}
          </button>
          <IconButton
            icon="edit"
            label={`Edit ${what}`}
            onClick={() => onEdit(alert)}
          />
          <IconButton
            icon="trash"
            label={`Delete ${what}`}
            onClick={() => onDelete(alert)}
          />
        </div>
      </td>
    </tr>
  )
}

function AlertsPage({ onOpen }) {
  const dispatch = useDispatch()
  const { items, status, error, checking, checkedAt, checkError } = useSelector(
    (state) => state.alerts,
  )
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const failed = status === 'error'
  const hasActive = items.some(({ active }) => active)

  // Picks up changes made on other devices.
  useEffect(() => {
    dispatch(loadAlerts())
  }, [dispatch])

  const create = async (values) =>
    createAlert.fulfilled.match(await dispatch(createAlert(values)))

  async function saveEdit(values) {
    const result = await dispatch(updateAlert({ id: editing.id, ...values }))
    const saved = updateAlert.fulfilled.match(result)
    if (saved) setEditing(null)
    return saved
  }

  const errorMessage = error && (
    <p role="alert" className="py-2 text-xs text-down">
      {error}{' '}
      {failed && (
        <button
          type="button"
          onClick={() => dispatch(loadAlerts())}
          className="cursor-pointer text-white underline"
        >
          Try again
        </button>
      )}
    </p>
  )

  return (
    <section aria-label="Alerts" className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl py-3">
        <div className="px-3">
          <h2 className="py-1 text-base font-medium text-white">Alerts</h2>
          <p className="pb-3 text-xs text-neutral-400">
            Prices are checked every minute during market hours, while this app
            is open.
          </p>
          <AlertForm submitLabel="Create alert" onSubmit={create} />
          {!editing && errorMessage}
          {hasActive && (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-xs text-neutral-400">
              <button
                type="button"
                disabled={checking}
                onClick={() => dispatch(checkAlerts(Date.now()))}
                className="cursor-pointer rounded bg-neutral-900 px-2.5 py-1.5 text-neutral-200 hover:bg-neutral-800 disabled:cursor-default disabled:opacity-50"
              >
                {checking ? 'Checking…' : 'Check now'}
              </button>
              {checkedAt && `Last checked at ${formatTime(checkedAt)}.`}
              {checkError && (
                <span role="alert" className="text-amber-400">
                  {checkError}
                </span>
              )}
            </p>
          )}
          {items.length === 0 && !failed && (
            <p role="status" className="py-2 text-neutral-400">
              {status === 'ready'
                ? 'No alerts yet. Choose a stock and price above to create one.'
                : 'Loading alerts…'}
            </p>
          )}
        </div>
        {items.length > 0 && (
          <div className="relative overflow-x-auto pt-2">
            <table className="w-full whitespace-nowrap tabular-nums">
              <thead className="text-xs text-neutral-400">
                <tr>
                  <th className="py-1.5 pl-3 text-left font-normal">Symbol</th>
                  <th className="pl-4 text-left font-normal">Condition</th>
                  <th className="pl-4 text-right font-normal">LTP</th>
                  <th className="pl-4 text-left font-normal">Status</th>
                  <th className="pl-4 text-right font-normal">Created on</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((alert) => (
                  <Row
                    key={alert.id}
                    alert={alert}
                    onOpen={onOpen}
                    onToggle={({ id, active }) =>
                      dispatch(updateAlert({ id, active: !active }))
                    }
                    onEdit={setEditing}
                    onDelete={setDeleting}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <Dialog title="Edit alert" onClose={() => setEditing(null)}>
          <AlertForm alert={editing} submitLabel="Save" onSubmit={saveEdit} />
          {errorMessage}
        </Dialog>
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete alert"
          action="Delete"
          onConfirm={() => dispatch(deleteAlert(deleting.id))}
          onClose={() => setDeleting(null)}
        >
          Delete the alert for{' '}
          <strong className="text-white">{deleting.symbol}</strong>{' '}
          {describe(deleting).toLowerCase()}?
        </ConfirmDialog>
      )}
    </section>
  )
}

export default AlertsPage
