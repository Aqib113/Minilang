import { createContext } from 'react'
import type { NodeHistory } from '../lib/history'
import type { LoopView } from '../lib/loops'
import type { Phase, StepPlan } from '../lib/stepPlan'
import type { Trace, TraceSnapshot } from '../types/trace'

export interface PlaybackValue {
  trace: Trace | undefined
  /** Undefined before the first step (index -1). */
  snapshot: TraceSnapshot | undefined
  /** The snapshot before the current one; an empty memory at the very start. */
  previous: TraceSnapshot
  /** -1 means "not started". */
  index: number
  total: number
  playing: boolean
  /** True when we arrived by stepping forward, so the dry-run choreography plays. */
  animated: boolean
  phase: Phase
  /** A trapped error is shown only once the CPU has reached it, so it never spoils the step. */
  faultRevealed: boolean
  plan: StepPlan | undefined
  loop: LoopView
  /** The program is waiting for the user to type a value. */
  awaitingInput: boolean
  /** Changes on every navigation; use to restart per-step effects. */
  token: number
  speed: number
  history: NodeHistory
  canBack: boolean
  canNext: boolean
  next: () => void
  back: () => void
  reset: () => void
  togglePlay: () => void
  jumpTo: (index: number) => void
  submitInput: () => void
}

export const PlaybackContext = createContext<PlaybackValue | null>(null)
