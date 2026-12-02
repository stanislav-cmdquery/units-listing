'use client'

import { useMemo, useState } from 'react'

import type { Unit } from '../../types/unit'
import { useUnitsListingConfig } from '../../context/UnitsListingContext'
import { useUnitsFilter } from '../../hooks/useUnitsFilter'
import { BuildingFilter } from '../Filters/BuildingFilter'
import { FiltersDropdown } from '../Filters/FiltersDropdown'
import { UnitTypeFilter } from '../Filters/UnitTypeFilter'
import { ViewToggle, type View } from './ViewToggle'
import './UnitsGrid.css'

type Props = {
  units: Unit[]
  isLoading: boolean
  isError: boolean
  onRetry?: () => void
  pageSize?: number
  header?: React.ReactNode
  showUnitTypeFilter?: boolean
  showBuildingFilter?: boolean
  renderCard: (unit: Unit) => React.ReactNode
  renderSkeletons: () => React.ReactNode
  renderTable: (units: Unit[]) => React.ReactNode
}

export function UnitsGrid({
  units,
  isLoading,
  isError,
  onRetry,
  pageSize,
  header,
  showUnitTypeFilter = false,
  showBuildingFilter = false,
  renderCard,
  renderSkeletons,
  renderTable,
}: Props) {
  const config = useUnitsListingConfig()
  const limit = pageSize ?? config.pageSize
  const { labels } = config

  const [view, setView] = useState<View>('cards')

  const {
    bathFilter,
    setBathFilter,
    priceMinStr,
    setPriceMinStr,
    priceMaxStr,
    setPriceMaxStr,
    outdoorFilter,
    toggleOutdoor,
    outdoorOptions,
    bathOptions,
    unitTypeFilter,
    toggleUnitType,
    clearUnitTypeFilter,
    unitTypeOptions,
    buildingFilter,
    setBuildingFilter,
    buildingOptions,
    filteredUnits,
    hasActiveFilters,
    isDropdownActive,
    clearAll,
    clearDropdown,
  } = useUnitsFilter(units, config.priceStep)

  // The panel's Clear also resets the beds and building sections it shows
  const handleDropdownClear = () => {
    clearDropdown()
    if (showUnitTypeFilter) clearUnitTypeFilter()
    if (showBuildingFilter) setBuildingFilter(null)
  }

  const limited = useMemo(() => filteredUnits.slice(0, limit), [filteredUnits, limit])

  const controls = (
    <>
      {header && <div className="ul-grid-header">{header}</div>}
      {/* With no units at all there is nothing to switch or filter; an empty result after
          filtering keeps the controls so the filters can be changed back */}
      {(isLoading || units.length > 0) && (
        <div className="ul-grid-controls">
          {/* Desktop only, like the unit-type filter; on mobile it lives in the Filters panel */}
          {showBuildingFilter && buildingOptions.length > 1 && (
            <ControlGroup title={labels.buildingFilterTitle} className="ul-grid-controls-building">
              <BuildingFilter
                options={buildingOptions}
                value={buildingFilter}
                onChange={setBuildingFilter}
                allLabel={labels.buildingAllLabel}
                ariaLabel={labels.buildingLabel}
              />
            </ControlGroup>
          )}
          {/* No caption over an empty selector when there are no units */}
          {showUnitTypeFilter && unitTypeOptions.length > 0 && (
            <div className="ul-grid-controls-left">
              <ControlGroup title={labels.unitTypeFilterTitle}>
                <UnitTypeFilter
                  options={unitTypeOptions}
                  value={unitTypeFilter}
                  onToggle={toggleUnitType}
                  onSelectAll={clearUnitTypeFilter}
                  allLabel={labels.unitTypeAllLabel}
                />
              </ControlGroup>
            </div>
          )}
          <div className="ul-grid-controls-right">
            <ControlGroup title={labels.viewTitle}>
              <ViewToggle view={view} onChange={setView} labelCards={labels.viewCard} labelList={labels.viewList} />
            </ControlGroup>
            <FiltersDropdown
              bathOptions={bathOptions}
              bathFilter={bathFilter}
              priceMinStr={priceMinStr}
              priceMaxStr={priceMaxStr}
              outdoorOptions={outdoorOptions}
              outdoorFilter={outdoorFilter}
              onBathChange={setBathFilter}
              onPriceMinChange={setPriceMinStr}
              onPriceMaxChange={setPriceMaxStr}
              onToggleOutdoor={toggleOutdoor}
              onClear={handleDropdownClear}
              isActive={isDropdownActive || (showBuildingFilter && buildingFilter != null)}
              bedOptions={showUnitTypeFilter ? unitTypeOptions : undefined}
              bedFilter={unitTypeFilter}
              onToggleBed={showUnitTypeFilter ? toggleUnitType : undefined}
              buildingOptions={showBuildingFilter ? buildingOptions : undefined}
              buildingFilter={buildingFilter}
              onBuildingChange={showBuildingFilter ? setBuildingFilter : undefined}
            />
          </div>
        </div>
      )}
    </>
  )

  if (isLoading) {
    return (
      <div className="ul-grid-root">
        {controls}
        <div className="ul-grid-grid">{renderSkeletons()}</div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="ul-grid-root">
        {controls}
        <div className="ul-grid-error">
          {onRetry ? (
            <button type="button" className="ul-grid-error-retry" onClick={onRetry}>
              {labels.retry}
            </button>
          ) : (
            labels.retry
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="ul-grid-root">
      {controls}

      {limited.length === 0 ? (
        <div className="ul-grid-empty">
          <p className="ul-grid-empty-title">{labels.emptyTitle}</p>
          {hasActiveFilters && (
            <button type="button" className="ul-grid-empty-clear" onClick={clearAll}>
              {labels.clearFilters}
            </button>
          )}
        </div>
      ) : view === 'cards' ? (
        <div className="ul-grid-grid">{limited.map(renderCard)}</div>
      ) : (
        renderTable(limited)
      )}
    </div>
  )
}

// Wraps a control with an optional caption; without one it adds no markup, so consumers that set
// no titles keep the old DOM
function ControlGroup({
  title,
  className,
  children,
}: {
  title: string
  className?: string
  children: React.ReactNode
}) {
  if (!title) return className ? <div className={className}>{children}</div> : <>{children}</>
  return (
    <div className={className ? `ul-grid-control-group ${className}` : 'ul-grid-control-group'}>
      <span className="ul-grid-control-title">{title}</span>
      {children}
    </div>
  )
}
