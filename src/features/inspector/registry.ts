import { DetailsSection } from './sections/DetailsSection'
import { HistorySection } from './sections/HistorySection'
import type { InspectorSection } from './types'

/**
 * The inspector's feature list. Add a section here and it appears for every memory cell
 * for which `isAvailable` returns true.
 */
const SECTIONS: InspectorSection[] = [
  { id: 'details', title: 'Details', order: 10, isAvailable: () => true, Component: DetailsSection },
  { id: 'history', title: 'Value history', order: 20, isAvailable: (data) => data.entries.length > 0, Component: HistorySection },
]

export const INSPECTOR_SECTIONS = [...SECTIONS].sort((a, b) => a.order - b.order)
