/*
 * Trace contract between the execution engine (later: the Python JSON IPC bridge) and the UI.
 * Everything the visualiser shows is derived from these plain JSON-friendly types.
 */

/** Stable identity of anything that can be pointed at, animated or inspected. */
export type NodeId = string

export type ValueType = 'int' | 'float' | 'bool' | 'string' | 'ptr'
export type ScalarValue = number | boolean | string | null

/** `var:<frameId>:<name>` for stack variables, `heap:<blockId>` for heap blocks. */
export const varNodeId = (frameId: string, name: string): NodeId => `var:${frameId}:${name}`
export const heapNodeId = (blockId: string): NodeId => `heap:${blockId}`
/** Pseudo node for the program's output console. */
export const CONSOLE_NODE: NodeId = 'console'

export interface Variable {
  id: NodeId
  name: string
  type: ValueType
  /** False between declaration and the first assignment. */
  initialized: boolean
  value: ScalarValue
  /** For pointers: id of the heap block it refers to. */
  pointsTo?: string | null
}

export interface StackFrame {
  /** Unique per call, e.g. `add#2`. */
  id: string
  function: string
  variables: Variable[]
}

export interface HeapBlock {
  id: string
  /** Beginner-friendly name, e.g. `#1`. */
  label: string
  /** Virtual address such as `0xheap01`; hidden unless enabled in Settings. */
  address: string
  type: ValueType
  initialized: boolean
  value: ScalarValue
  status: 'allocated' | 'freed'
}

/** A value read from memory (or a literal) and handed to the CPU. */
export interface Operand {
  label: string
  value: ScalarValue
  /** Overrides how the value is shown (pointers, etc.). */
  display?: string
  /** Where it is read from; omitted for literals and values the CPU already carries. */
  from?: NodeId
}

/** A value the CPU produces; it travels to `to` when there is a destination. */
export interface EvalResult {
  label: string
  value: ScalarValue
  display?: string
  to?: NodeId
  /** Set when the value is not computed by the CPU but comes from a cell (a returned value, a new block's address). */
  from?: NodeId
}

export type EvalVerb =
  | 'enter'
  | 'declare'
  | 'assign'
  | 'compute'
  | 'call'
  | 'return'
  | 'alloc'
  | 'free'
  | 'print'
  | 'leave'
  | 'exit'

/** The CPU reads operands, evaluates an expression, and writes results back. */
export interface EvalAction {
  type: 'eval'
  verb: EvalVerb
  /** Shown with names, e.g. `a + b`. */
  expression: string
  /** The same expression with values substituted, e.g. `20 + 22`. */
  evaluated?: string
  operands: Operand[]
  results: EvalResult[]
}

export type Construct = 'if' | 'while' | 'for'

export interface LoopInfo {
  /** Same for every check of one loop, e.g. `for@23`. */
  id: string
  counter: { label: string; node: NodeId }
  /** 1-based number of the check being made. */
  iteration: number
}

/** The CPU reads operands and takes one of two branches. */
export interface DecideAction {
  type: 'decide'
  construct: Construct
  expression: string
  evaluated: string
  operands: Operand[]
  result: boolean
  loop?: LoopInfo
}

/** The program waits for the user to type a value (`cin >> x`). The prompt is the last printed output line. */
export interface InputAction {
  type: 'input'
  expression: string
  /** Name of the variable being filled in. */
  label: string
  /** The value that was recorded for this run. */
  value: ScalarValue
  to: NodeId
}

export type Action = EvalAction | DecideAction | InputAction

export type FaultKind =
  | 'division-by-zero'
  | 'null-pointer'
  | 'use-after-free'
  | 'uninitialized-read'
  | 'type-mismatch'
  | 'step-limit'

/** A trapped runtime error. Never crashes the app; execution simply ends here. */
export interface Fault {
  kind: FaultKind
  line: number
  message: string
  fix: string
  /** Memory cells to highlight in red. */
  nodes: NodeId[]
}

export interface TraceSnapshot {
  /** 0-based position in the trace. */
  index: number
  line: number
  /** Short heading, e.g. `Create variable quiz`. */
  title: string
  /** One plain-English sentence. `**bold**` marks names, `[[7]]` marks values. */
  narration: string
  action: Action
  /** Oldest call first; the last frame is running. */
  frames: StackFrame[]
  heap: HeapBlock[]
  output: string[]
  fault?: Fault
}

export interface Trace {
  fileId: string
  status: 'finished' | 'fault' | 'step-limit'
  snapshots: TraceSnapshot[]
}
