import { use, useMemo } from 'react'
import { ChartContext, useChartSeries } from '../../hooks/useChartSeries'
import { formatCompact, formatPrice } from '../../lib/format'
import { getIndicatorLabel, INDICATORS } from '../../services/indicatorService'
import { IconButton } from '../Icon'

// Keeps guide lines such as RSI 40, 50 and 60 in view.
const includeLevels = (levels) => (getOriginal) => {
  const prices = levels.map(({ price }) => price)
  const info = getOriginal()
  if (!info?.priceRange) return info
  const { minValue, maxValue } = info.priceRange
  return {
    ...info,
    priceRange: {
      minValue: Math.min(minValue, ...prices),
      maxValue: Math.max(maxValue, ...prices),
    },
  }
}

// Draws one indicator and its label, on the price chart or in its own panel.
function IndicatorPanel({
  indicator,
  bars,
  dataKey,
  hoveredIndex,
  stretch = INDICATORS[indicator.type].stretch,
  onChange,
  onEdit,
  onRemove,
}) {
  const { type, params, colors, visible } = indicator
  const definition = INDICATORS[type]
  const label = getIndicatorLabel(indicator)

  const result = useMemo(
    () => definition.calculate(bars, params),
    [definition, bars, params],
  )

  const options = useMemo(
    () =>
      definition.series.map(({ key }) => ({
        color: colors[key],
        lineWidth: definition.overlay ? 2 : 1.5,
        visible,
        priceLineVisible: false,
        lastValueVisible: !definition.overlay,
        crosshairMarkerVisible: false,
        ...(definition.levels && {
          autoscaleInfoProvider: includeLevels(definition.levels),
        }),
        priceFormat: definition.compact
          ? { type: 'custom', formatter: formatCompact, minMove: 1 }
          : { type: 'price', precision: 2, minMove: 0.01 },
      })),
    [definition, colors, visible],
  )

  const series = useMemo(
    () =>
      definition.series.map(({ key, type: seriesType, getColor }, index) => ({
        key,
        type: seriesType,
        options: options[index],
        levels: index === 0 ? definition.levels : undefined,
        band: index === 0 ? definition.band : undefined,
        length: bars.length,
        getPoint: (i) => {
          const { time } = bars[i]
          const value = result[key][i]
          if (value === null) return { time }
          return getColor
            ? { time, value, color: getColor(i, result, colors) }
            : { time, value }
        },
      })),
    [definition, options, bars, result, colors],
  )

  const top = useChartSeries(use(ChartContext), {
    series,
    dataKey: `${dataKey}:${JSON.stringify([params, colors])}`,
    ownPane: !definition.overlay,
    stretch,
  })

  const index =
    hoveredIndex !== null && hoveredIndex < bars.length
      ? hoveredIndex
      : bars.length - 1
  const format = definition.compact ? formatCompact : formatPrice

  if (!definition.overlay && top === null) return null
  return (
    <div
      style={definition.overlay ? undefined : { top: top + 4 }}
      className={`pointer-events-auto flex w-fit items-center gap-x-2 rounded bg-black/70 px-1 ${definition.overlay ? '' : 'absolute left-2'} ${visible ? '' : 'opacity-50'}`}
    >
      <span className="text-neutral-300">{label}</span>
      {visible &&
        definition.series.map(({ key, label: name, getColor }) => {
          const value = result[key][index] ?? null
          if (value === null) return null
          return (
            <span
              key={key}
              title={name}
              className="flex items-center gap-1 text-neutral-100"
            >
              <span
                aria-hidden="true"
                className="h-0.5 w-2.5"
                style={{
                  background: getColor
                    ? getColor(index, result, colors)
                    : colors[key],
                }}
              />
              {format(value)}
            </span>
          )
        })}
      <span className="flex">
        <IconButton
          icon={visible ? 'eye' : 'eyeOff'}
          label={`${visible ? 'Hide' : 'Show'} ${label}`}
          onClick={() => onChange({ ...indicator, visible: !visible })}
        />
        <IconButton
          icon="settings"
          label={`${label} settings`}
          onClick={() => onEdit(indicator.id)}
        />
        <IconButton
          icon="close"
          label={`Remove ${label}`}
          onClick={() => onRemove(indicator.id)}
        />
      </span>
    </div>
  )
}

export default IndicatorPanel
