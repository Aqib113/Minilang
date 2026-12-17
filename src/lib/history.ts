import type { NodeId, TraceSnapshot } from '../types/trace'
import { heapDisplay, variableDisplay } from './format'

/** One value a memory cell held, and when it got it. */
export interface HistoryEntry {
  step: number
  line: number
  display: string
}

export type NodeHistory = Map<NodeId, HistoryEntry[]>

/**
 * Derives every cell's value history from the trace, so the engine never has to send it.
 * Entries are in chronological order; filter by `step <= currentStep` to get "what happened so far".
 */
export function buildHistory(snapshots: TraceSnapshot[]): NodeHistory {
  const history: NodeHistory = new Map()

  const record = (id: NodeId, step: number, line: number, display: string) => {
    const entries = history.get(id) ?? []
    if (entries[entries.length - 1]?.display !== display) entries.push({ step, line, display })
    history.set(id, entries)
  }

  for (const snapshot of snapshots) {
    for (const frame of snapshot.frames) {
      for (const variable of frame.variables) {
        record(variable.id, snapshot.index, snapshot.line, variableDisplay(variable, snapshot.heap))
      }
    }
    for (const block of snapshot.heap) {
      record(`heap:${block.id}`, snapshot.index, snapshot.line, heapDisplay(block))
    }
  }
  return history
}
