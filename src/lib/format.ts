import type { HeapBlock, ScalarValue, ValueType, Variable } from '../types/trace'

export function formatScalar(value: ScalarValue): string {
  if (typeof value === 'boolean') return value ? 'True' : 'False'
  if (typeof value === 'string') return `"${value}"`
  if (value === null) return 'null'
  return String(value)
}

export function variableDisplay(variable: Variable, heap: HeapBlock[], showAddresses = false): string {
  if (!variable.initialized) return '?'
  if (variable.type === 'ptr') {
    const target = heap.find((block) => block.id === variable.pointsTo)
    return target ? `→ ${showAddresses ? target.address : target.label}` : 'null'
  }
  return formatScalar(variable.value)
}

export function heapDisplay(block: HeapBlock): string {
  if (block.status === 'freed') return 'freed'
  return block.initialized ? formatScalar(block.value) : '?'
}

const TYPE_LABELS: Record<ValueType, string> = { int: 'Int', float: 'Float', bool: 'Bool', string: 'String', ptr: 'Ptr' }
export const typeLabel = (type: ValueType) => TYPE_LABELS[type]
