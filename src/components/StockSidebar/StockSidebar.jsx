import { useState } from 'react'
import { readStorage, writeStorage } from '../../lib/storage'
import StockList from './StockList'
import Watchlist from './Watchlist'

const STORAGE_KEY = 'stock-pro:sidebar-width'
const MIN = 240
const MAX = 640
const clamp = (width) => Math.round(Math.min(MAX, Math.max(MIN, width)))

// Beside the chart on large screens, and a drawer over it on small ones.
function StockSidebar({ selected, onSelect }) {
  const [width, setWidth] = useState(() =>
    clamp(Number(readStorage(STORAGE_KEY)) || 440),
  )

  function resize(next) {
    setWidth(clamp(next))
    writeStorage(STORAGE_KEY, clamp(next))
  }

  return (
    <aside
      aria-label="Stocks and watchlists"
      style={{ '--width': `${width}px` }}
      className="@container absolute inset-y-0 left-0 z-20 flex w-full max-w-md flex-col border-r border-neutral-800 bg-black lg:relative lg:w-(--width) lg:max-w-none lg:shrink-0"
    >
      <StockList selected={selected} onSelect={onSelect} />
      <Watchlist selected={selected} onSelect={onSelect} />
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize stock list"
        aria-valuenow={width}
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        tabIndex={0}
        onPointerDown={(event) => {
          event.preventDefault()
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
          const { left } =
            event.currentTarget.parentElement.getBoundingClientRect()
          resize(event.clientX - left)
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') resize(width - 20)
          if (event.key === 'ArrowRight') resize(width + 20)
        }}
        className="absolute inset-y-0 -right-1 z-10 hidden w-2 cursor-col-resize touch-none hover:bg-neutral-700 lg:block"
      />
    </aside>
  )
}

export default StockSidebar
