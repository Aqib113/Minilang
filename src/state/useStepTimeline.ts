import { useEffect, useMemo, useRef, useState } from 'react'
import { phaseSequence, type Phase, type StepPlan } from '../lib/stepPlan'

/**
 * Walks tidy → read → think → write → settled for one step. Without a plan (or when not animated)
 * the step is already settled. `token` restarts the walk whenever the user navigates.
 *
 * Each phase reads the speed when it starts, so changing the speed slider takes effect mid-step.
 * A gated read phase (waiting for the user to type) lasts until `released` becomes true.
 */
export function useStepTimeline(plan: StepPlan | undefined, animated: boolean, speed: number, token: number, released: boolean): Phase {
  const sequence = useMemo(() => (plan ? phaseSequence(plan) : []), [plan])
  const initial: Phase = plan && animated ? (sequence[0]?.phase ?? 'settled') : 'settled'
  const [state, setState] = useState<{ token: number; phase: Phase }>({ token, phase: initial })

  const speedRef = useRef(speed)
  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  useEffect(() => {
    if (!plan || !animated) return
    let timer = 0

    // Phase `i` has just begun: wait out its duration, then move on.
    const begin = (i: number) => {
      const slot = sequence[i]
      if (!slot || (slot.gated && !released)) return
      timer = window.setTimeout(() => {
        setState({ token, phase: sequence[i + 1]?.phase ?? 'settled' })
        begin(i + 1)
      }, slot.ms / speedRef.current)
    }

    const gate = sequence.findIndex((slot) => slot.gated)
    if (released && gate >= 0) {
      timer = window.setTimeout(() => {
        setState({ token, phase: sequence[gate + 1]?.phase ?? 'settled' })
        begin(gate + 1)
      }, 0)
    } else {
      begin(0)
    }
    return () => window.clearTimeout(timer)
  }, [plan, sequence, animated, token, released])

  return state.token === token ? state.phase : initial
}
