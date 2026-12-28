import { CHART_TYPES } from '../../utils/chartHelpers'

function ChartTypeSelector({ value, onChange }) {
  return (
    <select
      aria-label="Chart type"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="cursor-pointer rounded bg-neutral-900 px-2 py-1 text-xs"
    >
      {CHART_TYPES.map((type) => (
        <option key={type.value} value={type.value}>
          {type.label}
        </option>
      ))}
    </select>
  )
}

export default ChartTypeSelector
