import { useState } from 'react'
import Header from './components/Header'
import PaperTrading from './components/PaperTrading'
import RemoveStockDialog from './components/RemoveStockDialog'
import ChartContainer from './components/StockChart/ChartContainer'
import StockHeader from './components/StockDetails/StockHeader'
import StockSidebar from './components/StockSidebar/StockSidebar'
import WatchlistPage from './components/WatchlistPage'
import { openChart, usePage } from './hooks/usePage'
import { useSelectedStock, useStockLoader } from './hooks/useStockData'

const isLargeScreen = () => window.matchMedia('(min-width: 1024px)').matches

function App() {
  useStockLoader()
  const { symbol, name, quote, select } = useSelectedStock()
  const page = usePage()
  const onChart = page === 'chart'
  const [sidebarOpen, setSidebarOpen] = useState(isLargeScreen)
  const [paperOpen, setPaperOpen] = useState(false)

  function openStock(next) {
    select(next)
    openChart()
    if (!isLargeScreen()) setSidebarOpen(false)
  }

  return (
    <div className="flex h-dvh flex-col bg-black text-sm text-neutral-200">
      <Header
        page={page}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        paperOpen={paperOpen}
        onTogglePaper={() => setPaperOpen(!paperOpen)}
        onSelect={openStock}
      />
      {onChart && symbol && <StockHeader symbol={symbol} name={name} quote={quote} />}
      <main className="relative flex min-h-0 flex-1">
        {onChart ? (
          <>
            {sidebarOpen && (
              <StockSidebar selected={symbol} onSelect={openStock} />
            )}
            <ChartContainer symbol={symbol} name={name} />
          </>
        ) : (
          <WatchlistPage onOpen={openStock} />
        )}
        {/* Always mounted, because it holds the paper trading account. */}
        <PaperTrading open={onChart && paperOpen} symbol={symbol} />
      </main>
      <RemoveStockDialog />
    </div>
  )
}

export default App
