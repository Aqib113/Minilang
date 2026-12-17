import type { Action, NodeId, Operand } from '../types/trace'

export const operandsOf = (action: Action): Operand[] => (action.type === 'input' ? [] : action.operands)

/** Cells that are about to receive a value in this step. */
export function targetsOf(action: Action): NodeId[] {
  if (action.type === 'input') return [action.to]
  if (action.type === 'decide') return []
  return action.results.flatMap((result) => (result.to ? [result.to] : []))
}
