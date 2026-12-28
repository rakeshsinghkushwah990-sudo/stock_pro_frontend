import { useEffect, useRef } from 'react'
import { IconButton } from './Icon'

function Dialog({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    // React's autoFocus runs before the dialog is visible, so focus here instead.
    dialog.querySelector('[data-autofocus]')?.focus()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto w-full max-w-sm rounded-lg border border-neutral-700 bg-neutral-950 text-sm text-neutral-200 backdrop:bg-black/60"
    >
      <div className="flex max-h-[80dvh] flex-col">
        <div className="flex items-center justify-between border-b border-neutral-800 px-4 py-3">
          <h2 className="font-medium text-white">{title}</h2>
          <IconButton icon="close" label="Close" onClick={onClose} />
        </div>
        <div className="overflow-y-auto p-4">{children}</div>
      </div>
    </dialog>
  )
}

export default Dialog
