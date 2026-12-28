import { useState } from 'react'
import {
  createIndicator,
  getIndicatorLabel,
  INDICATOR_MENU,
  INDICATORS,
} from '../../services/indicatorService'
import Dialog from '../Dialog'
import { Icon } from '../Icon'

const GROUPS = Object.entries(
  Object.groupBy(INDICATOR_MENU, ({ type }) => INDICATORS[type].group),
).map(([name, items]) => ({
  name,
  items: items.map((item) => ({
    item,
    label: getIndicatorLabel(createIndicator(item)),
  })),
}))

function IndicatorToolbar({ indicators, onAdd }) {
  const [open, setOpen] = useState(false)
  const added = indicators.map(getIndicatorLabel)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex cursor-pointer items-center gap-1 rounded bg-neutral-900 py-1 pr-2.5 pl-1.5 text-xs whitespace-nowrap hover:bg-neutral-800"
      >
        <Icon name="plus" />
        Add indicator
      </button>
      {open && (
        <Dialog title="Add indicator" onClose={() => setOpen(false)}>
          <div className="space-y-4">
            {GROUPS.map((group) => (
              <section key={group.name}>
                <h3 className="pb-1.5 text-xs text-neutral-400">
                  {group.name}
                </h3>
                <ul className="grid grid-cols-2 gap-1.5">
                  {group.items.map(({ item, label }) => {
                    const count = added.filter((name) => name === label).length
                    return (
                      <li key={label}>
                        <button
                          type="button"
                          onClick={() => onAdd(createIndicator(item))}
                          className="flex h-full w-full cursor-pointer items-center justify-between gap-2 rounded bg-neutral-900 px-2.5 py-1.5 text-left hover:bg-neutral-800"
                        >
                          {label}
                          {count > 0 && (
                            <span className="shrink-0 text-xs text-up">
                              Added{count > 1 && ` ×${count}`}
                            </span>
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        </Dialog>
      )}
    </>
  )
}

export default IndicatorToolbar
