import { useState } from 'react'
import Header from './components/Header'
import PaperTrading from './components/PaperTrading'
import ChartContainer from './components/StockChart/ChartContainer'
import StockHeader from './components/StockDetails/StockHeader'
import StockSidebar from './components/StockSidebar/StockSidebar'
import { useSelectedStock, useStockLoader } from './hooks/useStockData'

const isLargeScreen = () => window.matchMedia('(min-width: 1024px)').matches

function App() {
  useStockLoader()
  const { symbol, name, quote, select } = useSelectedStock()
  const [sidebarOpen, setSidebarOpen] = useState(isLargeScreen)
  const [paperOpen, setPaperOpen] = useState(false)

  function openStock(next) {
    select(next)
    if (!isLargeScreen()) setSidebarOpen(false)
  }

  return (
    <div className="flex h-dvh flex-col bg-black text-sm text-neutral-200">
      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        paperOpen={paperOpen}
        onTogglePaper={() => setPaperOpen(!paperOpen)}
        onSelect={openStock}
      />
      {symbol && <StockHeader symbol={symbol} name={name} quote={quote} />}
      <main className="relative flex min-h-0 flex-1">
        {sidebarOpen && <StockSidebar selected={symbol} onSelect={openStock} />}
        <ChartContainer symbol={symbol} name={name} />
        <PaperTrading open={paperOpen} symbol={symbol} />
      </main>
    </div>
  )
}

export default App
