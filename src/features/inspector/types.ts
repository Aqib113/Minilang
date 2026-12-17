import type { ComponentType } from 'react'
import type { HistoryEntry } from '../../lib/history'
import type { NodeInfo } from '../../lib/nodes'
import type { TraceSnapshot } from '../../types/trace'

/** Everything a section needs to render. Extend this (not the sections) when a feature needs more data. */
export interface InspectorData {
  info: NodeInfo
  snapshot: TraceSnapshot
  /** Value history up to the current step, oldest first. */
  entries: HistoryEntry[]
  currentStep: number
  showAddresses: boolean
  jumpTo: (step: number) => void
}

/**
 * One block inside the inspector popover. To add a feature (e.g. "who points here", a value chart,
 * a type explanation) create a section component and register it in `registry.ts`.
 */
export interface InspectorSection {
  id: string
  title: string
  /** Lower numbers render first. */
  order: number
  isAvailable: (data: InspectorData) => boolean
  Component: ComponentType<{ data: InspectorData }>
}

export interface InspectorTriggerProps {
  tabIndex: 0
  onPointerEnter: (event: React.PointerEvent<HTMLElement>) => void
  onPointerLeave: () => void
  onContextMenu: (event: React.MouseEvent<HTMLElement>) => void
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void
}
