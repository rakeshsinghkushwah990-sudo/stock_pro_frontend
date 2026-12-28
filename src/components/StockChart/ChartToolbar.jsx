import { IconButton } from '../Icon'
import ChartTypeSelector from './ChartTypeSelector'
import IndicatorToolbar from './IndicatorToolbar'
import TimeframeSelector from './TimeframeSelector'

function ChartToolbar({
  interval,
  onIntervalChange,
  type,
  onTypeChange,
  indicators,
  onAddIndicator,
  onZoom,
  onReset,
  onFullscreen,
}) {
  return (
    <div
      role="toolbar"
      aria-label="Chart tools"
      className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-neutral-800 px-2 py-1.5"
    >
      <TimeframeSelector value={interval} onChange={onIntervalChange} />
      <ChartTypeSelector value={type} onChange={onTypeChange} />
      <IndicatorToolbar indicators={indicators} onAdd={onAddIndicator} />
      <div className="ml-auto flex">
        <IconButton icon="minus" label="Zoom out" onClick={() => onZoom(1.4)} />
        <IconButton icon="plus" label="Zoom in" onClick={() => onZoom(1 / 1.4)} />
        <IconButton icon="reset" label="Reset chart" onClick={onReset} />
        {document.fullscreenEnabled && (
          <IconButton icon="expand" label="Full screen" onClick={onFullscreen} />
        )}
      </div>
    </div>
  )
}

export default ChartToolbar
