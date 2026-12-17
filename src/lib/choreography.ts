import type { Action } from '../types/trace'

/**
 * How a step is acted out. Derived from the action alone, so the engine never has to say it.
 *   cpu    – values go to the Processing Unit, are worked out, and the answer travels to its cell
 *   spawn  – a literal value drops straight into its new cell from outside (no CPU needed)
 *   copy   – a value is copied directly from one cell to another (arguments, return values)
 *   label  – nothing travels; the statement is simply named while memory changes
 *   decide – a condition is checked and a branch is taken
 *   input  – the program waits for the user to type a value
 */
export type Route = 'cpu' | 'spawn' | 'copy' | 'label' | 'decide' | 'input'

export function routeOf(action: Action): Route {
  if (action.type === 'decide') return 'decide'
  if (action.type === 'input') return 'input'

  switch (action.verb) {
    case 'call':
      return 'copy'
    case 'alloc':
      return 'spawn'
    case 'enter':
    case 'leave':
    case 'exit':
    case 'free':
      return 'label'
  }

  if (action.verb === 'return' && action.results.some((result) => result.from)) return 'copy'
  if (action.operands.length === 0 && action.results.length === 0) return 'label'

  const onlyLiterals = action.operands.every((operand) => !operand.from)
  if (onlyLiterals && action.results.length > 0 && action.results.every((result) => result.to)) return 'spawn'
  return 'cpu'
}

const GOLDEN_ANGLE = 2.399963

/**
 * Direction a spawned value arrives from. Looks random, but is fixed per step and result
 * so the same program always plays the same way.
 */
export const spawnAngle = (stepIndex: number, resultIndex: number) => (stepIndex * 3 + resultIndex + 1) * GOLDEN_ANGLE
