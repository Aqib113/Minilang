import type {
  Action,
  Fault,
  HeapBlock,
  ScalarValue,
  StackFrame,
  Trace,
  TraceSnapshot,
  ValueType,
  Variable,
} from '../types/trace'
import { varNodeId } from '../types/trace'

interface SnapInput {
  line: number
  title: string
  narration: string
  action: Action
  fault?: Fault
}

/**
 * Mock-only helper: mutate a tiny virtual memory, then `snap()` to record it.
 * It exists so hand-written traces stay consistent; the real engine will emit the same JSON itself.
 */
export class TraceBuilder {
  private frames: StackFrame[] = []
  private heap: HeapBlock[] = []
  private output: string[] = []
  private snapshots: TraceSnapshot[] = []

  private readonly fileId: string

  constructor(fileId: string) {
    this.fileId = fileId
  }

  pushFrame(id: string, fn: string) {
    this.frames.push({ id, function: fn, variables: [] })
  }

  popFrame() {
    this.frames.pop()
  }

  private frame(id: string) {
    const frame = this.frames.find((candidate) => candidate.id === id)
    if (!frame) throw new Error(`No frame ${id}`)
    return frame
  }

  declare(frameId: string, name: string, type: ValueType, value?: ScalarValue, pointsTo?: string) {
    const variable: Variable = {
      id: varNodeId(frameId, name),
      name,
      type,
      initialized: value !== undefined || pointsTo !== undefined,
      value: value ?? null,
      pointsTo: pointsTo ?? null,
    }
    this.frame(frameId).variables.push(variable)
  }

  set(frameId: string, name: string, value: ScalarValue) {
    const variable = this.frame(frameId).variables.find((candidate) => candidate.name === name)
    if (!variable) throw new Error(`No variable ${name}`)
    variable.value = value
    variable.initialized = true
  }

  removeVariable(frameId: string, name: string) {
    const frame = this.frame(frameId)
    frame.variables = frame.variables.filter((variable) => variable.name !== name)
  }

  alloc(block: Omit<HeapBlock, 'status' | 'initialized'>) {
    this.heap.push({ ...block, initialized: true, status: 'allocated' })
  }

  setHeap(id: string, value: ScalarValue) {
    const block = this.heap.find((candidate) => candidate.id === id)
    if (!block) throw new Error(`No heap block ${id}`)
    block.value = value
  }

  free(id: string) {
    const block = this.heap.find((candidate) => candidate.id === id)
    if (block) block.status = 'freed'
  }

  clearHeap() {
    this.heap = []
  }

  print(text: string) {
    this.output.push(text)
  }

  snap(input: SnapInput) {
    this.snapshots.push({
      index: this.snapshots.length,
      ...input,
      frames: structuredClone(this.frames),
      heap: structuredClone(this.heap),
      output: [...this.output],
    })
  }

  build(status: Trace['status']): Trace {
    return { fileId: this.fileId, status, snapshots: this.snapshots }
  }
}
