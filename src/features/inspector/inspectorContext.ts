import { createContext } from 'react'
import type { NodeId } from '../../types/trace'
import type { InspectorTriggerProps } from './types'

export interface InspectorValue {
  /** Spread onto any element that represents a memory cell to make it inspectable. */
  bind: (id: NodeId) => InspectorTriggerProps
  close: () => void
}

export const InspectorContext = createContext<InspectorValue | null>(null)
