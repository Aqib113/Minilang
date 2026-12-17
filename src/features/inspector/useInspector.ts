import { useContext } from 'react'
import { InspectorContext } from './inspectorContext'

export function useInspector() {
  const context = useContext(InspectorContext)
  if (!context) throw new Error('useInspector must be used inside <InspectorProvider>')
  return context
}
