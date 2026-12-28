import BreezeSession from './BreezeSession'
import { IconButton } from './Icon'
import StockFinder from './StockSidebar/StockFinder'

function Header({ sidebarOpen, onToggleSidebar, paperOpen, onTogglePaper, onSelect }) {
  return (
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-neutral-800 px-3 py-2">
      <IconButton
        icon="sidebar"
        label={sidebarOpen ? 'Hide stock list' : 'Show stock list'}
        aria-expanded={sidebarOpen}
        onClick={onToggleSidebar}
      />
      <h1 className="font-semibold text-white">Stock Pro</h1>
      <div className="order-last flex w-full sm:order-none sm:w-auto sm:flex-1">
        <StockFinder onSelect={onSelect} />
      </div>
      <button
        type="button"
        aria-expanded={paperOpen}
        onClick={onTogglePaper}
        className="ml-auto cursor-pointer rounded bg-neutral-900 px-2.5 py-1.5 text-xs hover:bg-neutral-800 aria-expanded:bg-neutral-700 aria-expanded:text-white"
      >
        Paper trading
      </button>
      <BreezeSession />
    </header>
  )
}

export default Header
