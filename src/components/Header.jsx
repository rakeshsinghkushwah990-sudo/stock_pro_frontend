import BreezeSession from './BreezeSession'
import { IconButton } from './Icon'
import StockFinder from './StockSidebar/StockFinder'

const LINKS = [
  { page: 'chart', href: '#/', label: 'Chart' },
  { page: 'quick', href: '#/quick-chart', label: 'Quick chart' },
  { page: 'watchlist', href: '#/watchlist', label: 'Watchlist' },
  { page: 'alerts', href: '#/alerts', label: 'Alerts' },
]

function Header({
  page,
  sidebarOpen,
  onToggleSidebar,
  paperOpen,
  onTogglePaper,
  onSelect,
}) {
  const onChart = page === 'chart'
  return (
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-neutral-800 px-3 py-2">
      {onChart && (
        <IconButton
          icon="sidebar"
          label={sidebarOpen ? 'Hide stock list' : 'Show stock list'}
          aria-expanded={sidebarOpen}
          onClick={onToggleSidebar}
        />
      )}
      <h1 className="font-semibold text-white">Stock Pro</h1>
      <nav aria-label="Pages" className="flex gap-1">
        {LINKS.map((link) => (
          <a
            key={link.page}
            href={link.href}
            aria-current={link.page === page ? 'page' : undefined}
            className="rounded px-2.5 py-1.5 text-xs text-neutral-400 hover:text-white aria-[current=page]:bg-neutral-800 aria-[current=page]:text-white"
          >
            {link.label}
          </a>
        ))}
      </nav>
      <div className="order-last flex w-full sm:order-none sm:w-auto sm:flex-1">
        <StockFinder onSelect={onSelect} />
      </div>
      <div className="ml-auto flex items-center gap-3">
        {onChart && (
          <button
            type="button"
            aria-expanded={paperOpen}
            onClick={onTogglePaper}
            className="cursor-pointer rounded bg-neutral-900 px-2.5 py-1.5 text-xs hover:bg-neutral-800 aria-expanded:bg-neutral-700 aria-expanded:text-white"
          >
            Paper trading
          </button>
        )}
        <BreezeSession />
      </div>
    </header>
  )
}

export default Header
