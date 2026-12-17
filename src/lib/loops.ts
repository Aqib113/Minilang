import type { DecideAction, LoopInfo, TraceSnapshot } from '../types/trace'

export type LoopCheck = DecideAction & { loop: LoopInfo }

export const asLoopCheck = (snapshot: TraceSnapshot | undefined): LoopCheck | undefined =>
  snapshot?.action.type === 'decide' && snapshot.action.loop ? (snapshot.action as LoopCheck) : undefined

export const isLoopCheck = (snapshot: TraceSnapshot | undefined) => asLoopCheck(snapshot) !== undefined

export interface LoopView {
  /** The loop check being shown right now: its overlay is open. */
  open: LoopCheck | undefined
  /** A loop that has said "yes" and is still running its body. */
  active: LoopInfo | undefined
  /** The loop has just said "no" and is being left. */
  ending: boolean
}

/** Where we are with respect to loops at snapshot `index`, derived from the checks seen so far. */
export function loopViewAt(snapshots: TraceSnapshot[], index: number): LoopView {
  const running = new Map<string, LoopInfo>()
  for (let i = 0; i <= index; i++) {
    const check = asLoopCheck(snapshots[i])
    if (!check) continue
    running.delete(check.loop.id)
    if (check.result) running.set(check.loop.id, check.loop)
  }
  const open = asLoopCheck(snapshots[index])
  const last = [...running.values()].pop()
  const previousCheck = asLoopCheck(snapshots[index - 1])
  return { open, active: last, ending: !open && previousCheck?.result === false }
}
