import type { HeapBlock, NodeId, StackFrame, TraceSnapshot, Variable } from '../types/trace'
import { heapDisplay, variableDisplay } from './format'

export type NodeInfo =
  | { kind: 'var'; id: NodeId; variable: Variable; frame: StackFrame }
  | { kind: 'heap'; id: NodeId; block: HeapBlock }

export function findNode(snapshot: TraceSnapshot | undefined, id: NodeId): NodeInfo | undefined {
  if (!snapshot) return undefined
  for (const frame of snapshot.frames) {
    const variable = frame.variables.find((candidate) => candidate.id === id)
    if (variable) return { kind: 'var', id, variable, frame }
  }
  const block = snapshot.heap.find((candidate) => `heap:${candidate.id}` === id)
  return block ? { kind: 'heap', id, block } : undefined
}

export function nodeName(info: NodeInfo): string {
  return info.kind === 'var' ? info.variable.name : info.block.label
}

export function nodeDisplay(info: NodeInfo, snapshot: TraceSnapshot, showAddresses = false): string {
  return info.kind === 'var'
    ? variableDisplay(info.variable, snapshot.heap, showAddresses)
    : heapDisplay(info.block)
}
