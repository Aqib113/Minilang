import type { HeapBlock, NodeId, StackFrame, TraceSnapshot, Variable } from '../types/trace'
import { operandsOf, targetsOf } from './actions'
import type { Phase } from './stepPlan'

export const EMPTY_SNAPSHOT: TraceSnapshot = {
  index: -1,
  line: 0,
  title: 'Ready',
  narration: '',
  action: { type: 'eval', verb: 'enter', expression: '', operands: [], results: [] },
  frames: [],
  heap: [],
  output: [],
}

export interface MemoryView {
  frames: StackFrame[]
  heap: HeapBlock[]
  /** Cells about to receive a value; they keep their old look until it lands. */
  targets: Set<NodeId>
  /** Cells being read right now. */
  reading: Set<NodeId>
  /** Cells that just received their new value. */
  changed: Set<NodeId>
  /** Cells that caused a runtime error. */
  faulty: Set<NodeId>
  landed: boolean
}

const blankVariable = (variable: Variable): Variable => ({ ...variable, initialized: false, value: null, pointsTo: null })
const blankBlock = (block: HeapBlock): HeapBlock => ({ ...block, initialized: false, value: null, status: 'allocated' })

/**
 * The memory as it should look at this moment of the step: cells that are about to be written
 * still show what they held before (or an empty dashed box if brand new) until the value lands.
 */
export function buildMemoryView(snapshot: TraceSnapshot, previous: TraceSnapshot, phase: Phase): MemoryView {
  const landed = phase === 'settled'
  const { action } = snapshot

  const targets = new Set<NodeId>(targetsOf(action))
  const reading = new Set<NodeId>(
    phase === 'read' ? operandsOf(action).flatMap((operand) => (operand.from ? [operand.from] : [])) : [],
  )
  const faulty = new Set<NodeId>(phase === 'write' || phase === 'settled' ? (snapshot.fault?.nodes ?? []) : [])

  const previousVariables = new Map<string, Variable>(previous.frames.flatMap((frame) => frame.variables.map((v) => [v.id, v] as [string, Variable])))
  const previousBlocks = new Map<string, HeapBlock>(previous.heap.map((block) => [`heap:${block.id}`, block]))

  const frames = snapshot.frames.map((frame) => ({
    ...frame,
    variables: frame.variables.map((variable) =>
      landed || !targets.has(variable.id) ? variable : (previousVariables.get(variable.id) ?? blankVariable(variable)),
    ),
  }))

  const heap = snapshot.heap.map((block) => {
    const id = `heap:${block.id}`
    return landed || !targets.has(id) ? block : (previousBlocks.get(id) ?? blankBlock(block))
  })

  return { frames, heap, targets, reading, changed: landed ? targets : new Set(), faulty, landed }
}
