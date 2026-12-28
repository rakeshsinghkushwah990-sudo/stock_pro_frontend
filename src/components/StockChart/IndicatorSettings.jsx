import { useState } from 'react'
import {
  getColorFields,
  INDICATORS,
  isValidParam,
} from '../../services/indicatorService'
import Dialog from '../Dialog'

function ParamField({ field, value, onChange }) {
  const [text, setText] = useState(String(value))
  const valid = text !== '' && isValidParam(field, Number(text))
  const { min = 1, step = 1 } = field

  return (
    <label className="block">
      <span className="flex items-center justify-between gap-4">
        {field.label}
        <input
          type="number"
          min={min}
          max={500}
          step={step}
          value={text}
          aria-invalid={!valid}
          onChange={(event) => {
            const next = event.target.value
            setText(next)
            if (next !== '' && isValidParam(field, Number(next))) {
              onChange(Number(next))
            }
          }}
          className="w-24 rounded bg-neutral-900 px-2.5 py-1.5 text-right tabular-nums aria-invalid:outline aria-invalid:outline-down"
        />
      </span>
      {!valid && (
        <span className="mt-1 block text-right text-xs text-down">
          Enter {step === 1 ? 'a whole number' : 'a number'} from {min} to 500.
        </span>
      )}
    </label>
  )
}

// Changes apply to the chart straight away.
function IndicatorSettings({ indicator, onChange, onClose }) {
  const definition = INDICATORS[indicator.type]
  const { params, colors } = indicator

  return (
    <Dialog title={`${definition.name} settings`} onClose={onClose}>
      <div className="space-y-3">
        {definition.params.map((field) => (
          <ParamField
            key={field.key}
            field={field}
            value={params[field.key]}
            onChange={(value) =>
              onChange({
                ...indicator,
                params: { ...params, [field.key]: value },
              })
            }
          />
        ))}
        {getColorFields(definition).map(({ key, label }) => (
          <label
            key={key}
            className="flex items-center justify-between gap-4"
          >
            {label} color
            <input
              type="color"
              value={colors[key]}
              onChange={(event) =>
                onChange({
                  ...indicator,
                  colors: { ...colors, [key]: event.target.value },
                })
              }
              className="h-8 w-24 cursor-pointer rounded bg-neutral-900 p-1"
            />
          </label>
        ))}
      </div>
    </Dialog>
  )
}

export default IndicatorSettings
