'use client'
import { createContext, useContext, type ReactNode } from 'react'
import type { ImageComponent } from '../adapters/image'
import type { MotionAdapter } from '../adapters/motion'
import type { CopyIconComponent } from '../adapters/copyIcon'
import { DefaultImage } from '../adapters/image'
import { defaultMotionAdapter } from '../adapters/motion'
import { DefaultCopyIcon } from '../adapters/copyIcon'

export interface UnitsListingLabels {
  filtersTitle: string
  bathLabel: string
  priceLabel: string
  outdoorLabel: string
  unitTypeAllLabel: string
  // Optional so consumers typing a full labels object keep compiling; defaults fill them in
  buildingAllLabel?: string
  bedsLabel?: string
  buildingLabel?: string
  /** Captions above the control groups; an empty string renders no caption */
  buildingFilterTitle?: string
  unitTypeFilterTitle?: string
  viewTitle?: string
  bookTour: string
  copyLink: string
  emptyTitle: string
  emptySubtitle: string
  concessionMonths: string
  concessionWeeks: string
  viewCard: string
  viewList: string
  clearFilters: string
  showResults: string
  retry: string
}

export const defaultLabels: Required<UnitsListingLabels> = {
  filtersTitle: 'Filters',
  bathLabel: 'Baths',
  priceLabel: 'Price',
  outdoorLabel: 'Outdoor',
  unitTypeAllLabel: 'All',
  buildingAllLabel: 'Any',
  bedsLabel: 'Beds',
  buildingLabel: 'Building',
  buildingFilterTitle: '',
  unitTypeFilterTitle: '',
  viewTitle: '',
  bookTour: 'Book Tour',
  copyLink: 'Copy',
  emptyTitle: 'No units available',
  emptySubtitle: 'Try adjusting your filters',
  concessionMonths: 'Months Free',
  concessionWeeks: 'Weeks Free',
  viewCard: 'Cards',
  viewList: 'List',
  clearFilters: 'Clear',
  showResults: 'Show results',
  retry: 'Try again',
}

export interface UnitsListingConfig {
  labels: Required<UnitsListingLabels>
  /** Building tag on cards and the lightbox, Building column in the table */
  showBuilding: boolean
  ImageComponent: ImageComponent
  CopyIconComponent: CopyIconComponent
  motion: MotionAdapter
  pageSize: number
  skeletonCount: number
  priceStep: number
  onBookTour?: (unit: import('../types/unit').Unit) => void
  renderBookTourModal?: (ctx: { unit: import('../types/unit').Unit; close: () => void }) => ReactNode
}

export interface UnitsListingConfigInput {
  showBuilding?: boolean
  labels?: Partial<UnitsListingLabels>
  ImageComponent?: ImageComponent
  CopyIconComponent?: CopyIconComponent
  motion?: MotionAdapter
  pageSize?: number
  skeletonCount?: number
  priceStep?: number
  onBookTour?: (unit: import('../types/unit').Unit) => void
  renderBookTourModal?: (ctx: { unit: import('../types/unit').Unit; close: () => void }) => ReactNode
}

const UnitsListingContext = createContext<UnitsListingConfig>({
  labels: defaultLabels,
  showBuilding: false,
  ImageComponent: DefaultImage,
  CopyIconComponent: DefaultCopyIcon,
  motion: defaultMotionAdapter,
  pageSize: 25,
  skeletonCount: 10,
  priceStep: 50,
})

export function UnitsListingProvider({
  children,
  value,
}: {
  children: ReactNode
  value: UnitsListingConfigInput
}) {
  const merged: UnitsListingConfig = {
    labels: { ...defaultLabels, ...value.labels },
    showBuilding: value.showBuilding ?? false,
    ImageComponent: value.ImageComponent ?? DefaultImage,
    CopyIconComponent: value.CopyIconComponent ?? DefaultCopyIcon,
    motion: value.motion ?? defaultMotionAdapter,
    pageSize: value.pageSize ?? 25,
    skeletonCount: value.skeletonCount ?? 10,
    priceStep: value.priceStep ?? 50,
    onBookTour: value.onBookTour,
    renderBookTourModal: value.renderBookTourModal,
  }
  return (
    <UnitsListingContext.Provider value={merged}>
      {children}
    </UnitsListingContext.Provider>
  )
}

export function useUnitsListingConfig(): UnitsListingConfig {
  return useContext(UnitsListingContext)
}
