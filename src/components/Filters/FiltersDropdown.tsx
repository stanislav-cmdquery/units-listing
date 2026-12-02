'use client'

import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'

import { useUnitsListingConfig } from '../../context/UnitsListingContext'
import { useClickOutside } from '../../hooks/useClickOutside'
import { ButtonGroup } from '../../ui/ButtonGroup/ButtonGroup'
import type { BathFilter, OutdoorFilter } from '../../hooks/useUnitsFilter'
import { ArrowDown } from './ArrowDown'
import './FiltersDropdown.css'

function capitalise(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

type Props = {
  bathOptions: number[]
  bathFilter: BathFilter
  priceMinStr: string
  priceMaxStr: string
  outdoorOptions: string[]
  outdoorFilter: OutdoorFilter
  onBathChange: (bath: BathFilter) => void
  onPriceMinChange: (v: string) => void
  onPriceMaxChange: (v: string) => void
  onToggleOutdoor: (v: string) => void
  onClear: () => void
  isActive: boolean
  /** Beds section, a mobile-only twin of the unit-type pills that sit outside the panel on desktop */
  bedOptions?: number[]
  bedFilter?: number[]
  onToggleBed?: (beds: number) => void
  /** Building section; rendered only with two or more options */
  buildingOptions?: string[]
  buildingFilter?: string | null
  onBuildingChange?: (building: string | null) => void
}

function getBedLabel(beds: number): string {
  return beds === 0 ? 'Studio' : `${beds}-Bed`
}

function getBathLabel(bath: number): string {
  return bath >= 3 ? `${bath}+` : `${bath}`
}

export function FiltersDropdown({
  bathOptions,
  bathFilter,
  priceMinStr,
  priceMaxStr,
  outdoorOptions,
  outdoorFilter,
  onBathChange,
  onPriceMinChange,
  onPriceMaxChange,
  onToggleOutdoor,
  onClear,
  isActive,
  bedOptions = [],
  bedFilter = [],
  onToggleBed,
  buildingOptions = [],
  buildingFilter = null,
  onBuildingChange,
}: Props) {
  const { labels } = useUnitsListingConfig()
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useClickOutside([rootRef], () => setIsOpen(false))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('keyup', onKey)
    return () => document.removeEventListener('keyup', onKey)
  }, [])

  const bathButtonOptions: { value: BathFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    ...bathOptions.map((b) => ({ value: b as BathFilter, label: getBathLabel(b) })),
  ]

  // ButtonGroup values can't be null, so '' stands for "any building" (names are never empty)
  const ANY_BUILDING = ''
  const showBeds = onToggleBed != null && bedOptions.length > 0
  const showBuilding = onBuildingChange != null && buildingOptions.length > 1
  const buildingButtonOptions = [
    { value: ANY_BUILDING, label: labels.buildingAllLabel },
    ...buildingOptions.map((b) => ({ value: b, label: b })),
  ]

  const handleClear = () => {
    onClear()
    setIsOpen(false)
  }

  return (
    <div ref={rootRef} className="ul-filters-root">
      <button
        type="button"
        className={clsx('ul-filters-trigger', isActive && 'ul-filters-trigger-active')}
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-label="Open filters"
      >
        Filters
        <ArrowDown className={clsx('ul-filters-arrow-down', isOpen && 'ul-filters-arrow-down-active')} />
      </button>

      {/* Dims the page under the open panel; a click on it closes the filters */}
      {isOpen && <div className="ul-filters-overlay" aria-hidden="true" onClick={() => setIsOpen(false)} />}

      {isOpen && (
        <div className="ul-filters-panel" role="dialog" aria-label={labels.filtersTitle}>
          {/* The header and Show results are mobile-only; the desktop dropdown hides them */}
          <div className="ul-filters-header">
            <div className="ul-filters-title">{labels.filtersTitle}</div>
            <button
              type="button"
              className="ul-filters-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close filters"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18" stroke="currentColor" strokeWidth="1.5" />
                <path d="M6 6L18 18" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          </div>

          {showBeds && (
            <div className="ul-filters-section ul-filters-section-beds">
              <div className="ul-filters-section-label">{labels.bedsLabel}</div>
              <div className="ul-filters-beds-group">
                {bedOptions.map((beds) => {
                  const active = bedFilter.includes(beds)
                  return (
                    <button
                      key={beds}
                      type="button"
                      className={clsx('ul-filters-beds-item', active && 'ul-filters-beds-item-active')}
                      aria-pressed={active}
                      onClick={() => onToggleBed(beds)}
                    >
                      {getBedLabel(beds)}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {showBuilding && (
            <div className="ul-filters-section">
              <div className="ul-filters-section-label">{labels.buildingLabel}</div>
              <ButtonGroup
                options={buildingButtonOptions}
                value={buildingFilter ?? ANY_BUILDING}
                onChange={(v) => onBuildingChange(v === ANY_BUILDING ? null : v)}
                className="ul-filters-building-group"
              />
            </div>
          )}

          <div className="ul-filters-section">
            <div className="ul-filters-section-label">Bathrooms</div>
            <ButtonGroup
              options={bathButtonOptions}
              value={bathFilter}
              onChange={onBathChange}
              className="ul-filters-bath-group"
            />
          </div>

          <div className="ul-filters-section">
            <div className="ul-filters-section-label">Price</div>
            <div className="ul-filters-price-row">
              <div className="ul-filters-price-input-wrapper">
                <span className="ul-filters-price-prefix" aria-hidden="true">
                  $
                </span>
                <input
                  type="number"
                  className="ul-filters-price-input"
                  placeholder="Min"
                  value={priceMinStr}
                  onChange={(e) => onPriceMinChange(e.target.value)}
                  min={0}
                  aria-label="Minimum price"
                />
              </div>
              <div className="ul-filters-price-separator" aria-hidden="true" />
              <div className="ul-filters-price-input-wrapper">
                <span className="ul-filters-price-prefix" aria-hidden="true">
                  $
                </span>
                <input
                  type="number"
                  className="ul-filters-price-input"
                  placeholder="Max"
                  value={priceMaxStr}
                  onChange={(e) => onPriceMaxChange(e.target.value)}
                  min={0}
                  aria-label="Maximum price"
                />
              </div>
            </div>
          </div>

          {outdoorOptions.length > 0 && (
            <div className="ul-filters-section">
              <div className="ul-filters-section-label">Outdoor Space</div>
              <div className="ul-filters-outdoor-group">
                {outdoorOptions.map((v) => {
                  const active = outdoorFilter.includes(v)
                  return (
                    <button
                      key={v}
                      type="button"
                      className={clsx('ul-filters-outdoor-item', active && 'ul-filters-outdoor-item-active')}
                      aria-pressed={active}
                      onClick={() => onToggleOutdoor(v)}
                    >
                      {capitalise(v)}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="ul-filters-actions">
            <button type="button" className="ul-filters-clear-btn" onClick={handleClear}>
              Clear
            </button>
            {/* Filters apply as they change, so this only closes the panel */}
            <button type="button" className="ul-filters-apply-btn" onClick={() => setIsOpen(false)}>
              {labels.showResults}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
