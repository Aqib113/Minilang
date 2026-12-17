import type { TraceSnapshot } from '../types/trace'
import { routeOf, type Route } from './choreography'
import { isLoopCheck } from './loops'

/**
 * Every step is played like a teacher's dry run:
 *   tidy    – what the previous step left behind shrinks away
 *   read    – values are picked up from memory (and carried to the CPU)
 *   think   – the CPU substitutes values and works out the answer
 *   write   – the answer travels to its destination (or the branch is taken)
 *   settled – everything has landed
 */
export type Phase = 'tidy' | 'read' | 'think' | 'write' | 'settled'

export interface StepPlan {
  route: Route
  tidy: number
  read: number
  think: number
  write: number
  /** The read phase lasts until the user has typed a value. */
  gated: boolean
}

/** Durations in ms at 1x speed. A zero means the phase is skipped. */
export function planStep(snapshot: TraceSnapshot, previous: TraceSnapshot): StepPlan {
  const { action } = snapshot
  const route = routeOf(action)
  // The loop panel needs time to swell open or shrink away before anything else happens.
  const tidy = previous.index < 0 ? 0 : isLoopCheck(previous) || isLoopCheck(snapshot) ? 520 : 300
  const fromMemory = action.type !== 'input' && action.operands.some((operand) => operand.from)
  const hasOperands = action.type !== 'input' && action.operands.length > 0
  const base = { route, tidy, gated: false }

  switch (route) {
    case 'cpu': {
      const hasDestination = action.type === 'eval' && action.results.some((result) => result.to)
      return {
        ...base,
        read: fromMemory ? 800 : hasOperands ? 450 : 0,
        think: 700,
        write: hasDestination ? 850 : snapshot.fault ? 900 : 0,
      }
    }
    case 'decide':
      return { ...base, read: fromMemory ? 800 : 450, think: 800, write: 800 }
    case 'spawn':
      return { ...base, read: 0, think: 0, write: 1000 }
    case 'copy':
      return { ...base, read: 550, think: 0, write: 900 }
    case 'input':
      return { ...base, read: 0, think: 0, write: 900, gated: true }
    case 'label':
      return { ...base, read: fromMemory ? 550 : 0, think: 550, write: snapshot.fault ? 900 : 0 }
  }
}

/** Time the step takes once the user (if needed) has answered. */
export const totalMs = (plan: StepPlan) => plan.tidy + plan.read + plan.think + plan.write

export interface PhaseSlot {
  phase: Exclude<Phase, 'settled'>
  ms: number
  gated: boolean
}

const ORDER = ['tidy', 'read', 'think', 'write'] as const

/** The phases that actually run, in order; `settled` always follows the last one. */
export function phaseSequence(plan: StepPlan): PhaseSlot[] {
  return ORDER.flatMap((phase) => {
    const gated = phase === 'read' && plan.gated
    return plan[phase] > 0 || gated ? [{ phase, ms: plan[phase], gated }] : []
  })
}
