'use client'

import clsx from 'clsx'

import './UnitTypeFilter.css'

type Props = {
  options: string[]
  /** Selected building; null means any building */
  value: string | null
  onChange: (building: string | null) => void
  allLabel: string
  /** Accessible name of the group, e.g. "Building" */
  ariaLabel?: string
  className?: string
}

// Single-select counterpart of UnitTypeFilter. It shares the unit-type item classes so both
// segmented controls look the same and consumer overrides apply to both.
export function BuildingFilter({ options, value, onChange, allLabel, ariaLabel, className }: Props) {
  // A choice between fewer than two buildings filters nothing
  if (options.length < 2) return null

  const items: { key: string; label: string; building: string | null }[] = [
    { key: '__all__', label: allLabel, building: null },
    ...options.map((building) => ({ key: building, label: building, building })),
  ]

  return (
    <div role="group" aria-label={ariaLabel} className={clsx('ul-unit-type-filter-root', 'ul-building-filter-root', className)}>
      {items.map(({ key, label, building }) => {
        const active = value === building
        return (
          <button
            key={key}
            type="button"
            className={clsx('ul-unit-type-filter-item', active && 'ul-unit-type-filter-item-active')}
            aria-pressed={active}
            onClick={() => onChange(building)}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
