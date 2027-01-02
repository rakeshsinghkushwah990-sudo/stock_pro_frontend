import Dialog from './Dialog'

function ConfirmDialog({ title, action, onConfirm, onClose, children }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p>{children}</p>
      <div className="flex justify-end gap-2 pt-4">
        <button
          type="button"
          data-autofocus
          onClick={onClose}
          className="cursor-pointer rounded px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm()
            onClose()
          }}
          className="cursor-pointer rounded bg-down px-3 py-1.5 text-xs font-medium text-black hover:brightness-110"
        >
          {action}
        </button>
      </div>
    </Dialog>
  )
}

export default ConfirmDialog
