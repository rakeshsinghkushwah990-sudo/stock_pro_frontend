import { useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { findStock } from '../services/stockService'
import { addStock } from '../store/stockSlice'
import Dialog from './Dialog'

const FIELD =
  'w-full rounded border border-neutral-700 bg-black px-2.5 py-2 text-white outline-none focus:border-neutral-400 disabled:opacity-50'

// Saves a stock with its symbol, company name and sector. The symbol is checked
// on NSE first, which also fills in the name.
function AddStockDialog({ onAdded, onClose }) {
  const dispatch = useDispatch()
  const stocks = useSelector((state) => state.stocks.items)
  const [text, setText] = useState('')
  const [name, setName] = useState('')
  const [sector, setSector] = useState('')
  const [checking, setChecking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const checked = useRef(null) // the last symbol found on NSE
  const filled = useRef('') // the name filled in for it
  const latest = useRef('') // what the symbol field holds now

  const symbol = text.trim().toUpperCase()
  const ready = symbol && name.trim() && sector.trim()

  async function check() {
    if (checked.current === symbol) return
    if (stocks.some((stock) => stock.symbol === symbol)) {
      throw new Error(`${symbol} is already in your stock list.`)
    }
    const stock = await findStock(symbol)
    if (latest.current !== symbol) return // the symbol was changed meanwhile
    checked.current = symbol
    // Keeps a name that was typed by hand.
    const previous = filled.current
    filled.current = stock.name
    setName((current) =>
      current.trim() === '' || current === previous ? stock.name : current,
    )
  }

  async function checkSymbol() {
    if (!symbol || saving) return
    setChecking(true)
    try {
      await check()
    } catch (failure) {
      if (latest.current === symbol) setError(failure.message)
    }
    setChecking(false)
  }

  async function submit(event) {
    event.preventDefault()
    if (!ready || saving) return
    setSaving(true)
    setError('')
    try {
      await check()
      await dispatch(
        addStock({ symbol, name: name.trim(), sector: sector.trim() }),
      ).unwrap()
      onAdded()
      onClose()
    } catch (failure) {
      setError(failure.message)
      setSaving(false)
    }
  }

  return (
    <Dialog title="Add stock" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <label className="block space-y-1.5">
          <span className="text-xs text-neutral-400">Symbol</span>
          <input
            data-autofocus
            value={text}
            maxLength={20}
            placeholder="e.g. NH"
            autoComplete="off"
            spellCheck="false"
            disabled={saving}
            onChange={(event) => {
              setText(event.target.value)
              latest.current = event.target.value.trim().toUpperCase()
              setError('')
            }}
            onBlur={checkSymbol}
            className={`uppercase placeholder:normal-case ${FIELD}`}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs text-neutral-400">Company name</span>
          <input
            value={name}
            maxLength={200}
            placeholder={
              checking ? 'Finding the name…' : 'e.g. Narayana Hrudayalaya Ltd'
            }
            autoComplete="off"
            disabled={saving}
            onChange={(event) => setName(event.target.value)}
            className={FIELD}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs text-neutral-400">Sector</span>
          <input
            value={sector}
            maxLength={100}
            placeholder="e.g. Healthcare"
            autoComplete="off"
            disabled={saving}
            onChange={(event) => setSector(event.target.value)}
            className={FIELD}
          />
        </label>
        <p role="alert" className="text-xs break-words text-down empty:hidden">
          {error}
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!ready || saving}
            className="cursor-pointer rounded bg-white px-3 py-1.5 text-xs font-medium text-black hover:bg-neutral-200 disabled:cursor-default disabled:opacity-40"
          >
            {saving ? 'Adding…' : 'Add stock'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default AddStockDialog
