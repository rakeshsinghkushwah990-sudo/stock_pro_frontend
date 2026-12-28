import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { saveBreezeSession } from '../services/breezeService'
import { sessionSaved } from '../store/stockSlice'
import Dialog from './Dialog'

function SessionForm({ onClose }) {
  const dispatch = useDispatch()
  const [sessionId, setSessionId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const value = sessionId.trim()

  async function handleSubmit(event) {
    event.preventDefault()
    if (!value || saving) return
    setSaving(true)
    setError('')
    try {
      await saveBreezeSession(value)
      dispatch(sessionSaved())
      onClose()
    } catch (failure) {
      setError(failure.message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label className="block space-y-1.5">
        <span className="text-xs text-neutral-400">Breeze session ID</span>
        <input
          data-autofocus
          type="text"
          autoComplete="off"
          spellCheck="false"
          maxLength={200}
          value={sessionId}
          onChange={(event) => {
            setSessionId(event.target.value)
            setError('')
          }}
          disabled={saving}
          className="w-full rounded border border-neutral-700 bg-black px-2.5 py-2 text-white outline-none focus:border-neutral-400 disabled:opacity-50"
        />
      </label>
      <p role="alert" className="text-xs break-words text-red-400 empty:hidden">
        {error}
      </p>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800"
        >
          Close
        </button>
        <button
          type="submit"
          disabled={!value || saving}
          className="cursor-pointer rounded bg-white px-3 py-1.5 text-xs font-medium text-black hover:bg-neutral-200 disabled:cursor-default disabled:opacity-40"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  )
}

function BreezeSession() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="cursor-pointer rounded bg-neutral-900 px-2.5 py-1.5 text-xs hover:bg-neutral-800"
      >
        Session ID
      </button>
      {open && (
        <Dialog title="Save session ID" onClose={() => setOpen(false)}>
          <SessionForm onClose={() => setOpen(false)} />
        </Dialog>
      )}
    </>
  )
}

export default BreezeSession
