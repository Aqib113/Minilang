/*
 * Stage 1 only: hand-written snapshots for the single demo program (scores_demo.mini).
 * Replaced in Stage 2 by the TraceSnapshot contract (src/types/trace.ts) and mock traces.
 */
import { DEMO_FILE_ID } from './sampleFiles'

export type VariableStatus = 'uninitialized' | 'assigned' | 'updated' | 'error'
export type HeapStatus = 'new' | 'assigned' | 'updated' | 'freed'

export interface VariablePreview {
  name: string
  type: string
  value?: string
  status: VariableStatus
  /** Heap block id this pointer refers to. */
  pointsTo?: string
}

export interface FramePreview {
  name: string
  variables: VariablePreview[]
}

export interface HeapPreview {
  id: string
  label: string
  type: string
  value?: string
  address: string
  status: HeapStatus
}

export interface WatchedValue {
  name: string
  value: string
}

export type ProcessingPreview =
  | {
      kind: 'loop'
      keyword: string
      loopVariable: WatchedValue
      iteration: number
      watching: WatchedValue[]
      evaluated: string
      result: boolean
    }
  | { kind: 'condition'; keyword: string; evaluated: string; result: boolean }
  | { kind: 'calculation'; title: string; inputs: WatchedValue[]; expression: string; outputs: WatchedValue[] }
  | { kind: 'error'; expression: string; reason: string }

export interface StaticPreview {
  line: number
  snapshot: number
  totalSteps: number
  stepTitle: string
  /** Oldest frame first; the last frame is the one currently running. */
  frames: FramePreview[]
  heap: HeapPreview[]
  processing: ProcessingPreview
  output: string[]
  /** Trace sentence. **name** renders bold, [[value]] renders as a green value. */
  trace: string
  error?: { line: number; message: string; fix: string }
}

type Step = Omit<StaticPreview, 'snapshot' | 'totalSteps' | 'stepTitle'> & { title: string }

const v = (
  name: string,
  type: string,
  value: string | undefined,
  status: VariableStatus = 'assigned',
): VariablePreview => ({ name, type, value, status })

const pointer = (status: VariableStatus = 'assigned'): VariablePreview => ({
  name: 'totalScore',
  type: 'Ptr',
  status,
  pointsTo: 'h1',
})

const heapBox = (value: string, status: HeapStatus): HeapPreview => ({
  id: 'h1',
  label: '#1',
  type: 'Int',
  value,
  address: '0xheap01',
  status,
})

const frame = (name: string, ...variables: VariablePreview[]): FramePreview => ({ name, variables })

const quiz = (s: VariableStatus = 'assigned') => v('quiz', 'Int', '20', s)
const exam = (s: VariableStatus = 'assigned') => v('exam', 'Int', '22', s)
const flag = (value: 'False' | 'True', s: VariableStatus = 'assigned') => v('isPassed', 'Bool', value, s)
const round = (value: string, s: VariableStatus = 'updated') => v('round', 'Int', value, s)

const mainAfterLoopInit = (r: string, passed: 'False' | 'True', roundStatus: VariableStatus = 'assigned') =>
  frame('main()', quiz(), exam(), flag(passed), pointer(), round(r, roundStatus))

const STEPS: Step[] = [
  {
    title: 'Program starts in main()',
    line: 10,
    frames: [frame('main()')],
    heap: [],
    processing: {
      kind: 'calculation',
      title: 'Function Call',
      inputs: [],
      expression: 'main()',
      outputs: [{ name: 'new frame', value: 'main()' }],
    },
    output: [],
    trace: 'The computer calls **main()**. A new frame appears on the stack, empty for now.',
  },
  {
    title: 'Create variable quiz',
    line: 12,
    frames: [frame('main()', quiz('updated'))],
    heap: [],
    processing: {
      kind: 'calculation',
      title: 'Create Variable',
      inputs: [],
      expression: 'int quiz = 20',
      outputs: [{ name: 'quiz', value: '20' }],
    },
    output: [],
    trace: 'A box named **quiz** appears on the stack and stores [[20]].',
  },
  {
    title: 'Create variable exam',
    line: 13,
    frames: [frame('main()', quiz(), exam('updated'))],
    heap: [],
    processing: {
      kind: 'calculation',
      title: 'Create Variable',
      inputs: [],
      expression: 'int exam = 22',
      outputs: [{ name: 'exam', value: '22' }],
    },
    output: [],
    trace: 'A box named **exam** appears next to **quiz** and stores [[22]].',
  },
  {
    title: 'Create variable isPassed',
    line: 14,
    frames: [frame('main()', quiz(), exam(), flag('False', 'updated'))],
    heap: [],
    processing: {
      kind: 'calculation',
      title: 'Create Variable',
      inputs: [],
      expression: 'bool isPassed = false',
      outputs: [{ name: 'isPassed', value: 'False' }],
    },
    output: [],
    trace: '**isPassed** starts as [[False]]. A bool can only be True or False.',
  },
  {
    title: 'Allocate memory on the heap',
    line: 17,
    frames: [frame('main()', quiz(), exam(), flag('False'), pointer('updated'))],
    heap: [heapBox('0', 'new')],
    processing: {
      kind: 'calculation',
      title: 'Allocate on Heap',
      inputs: [],
      expression: 'new int(0)',
      outputs: [{ name: '#1', value: '0' }],
    },
    output: [],
    trace:
      '**new** asks for a box on the heap, holding [[0]]. **totalScore** is a pointer: the arrow shows where that box lives.',
  },
  {
    title: 'Call add(quiz, exam)',
    line: 5,
    frames: [
      frame('main()', quiz(), exam(), flag('False'), pointer()),
      frame('add()', v('a', 'Int', '20', 'updated'), v('b', 'Int', '22', 'updated'), v('sum', 'Int', undefined, 'uninitialized')),
    ],
    heap: [heapBox('0', 'assigned')],
    processing: {
      kind: 'calculation',
      title: 'Function Call',
      inputs: [
        { name: 'quiz', value: '20' },
        { name: 'exam', value: '22' },
      ],
      expression: 'add(quiz, exam)',
      outputs: [
        { name: 'a', value: '20' },
        { name: 'b', value: '22' },
      ],
    },
    output: [],
    trace:
      'A new frame **add()** is stacked on top of **main()**. The values [[20]] and [[22]] are copied into **a** and **b**.',
  },
  {
    title: 'Compute sum inside add()',
    line: 6,
    frames: [
      frame('main()', quiz(), exam(), flag('False'), pointer()),
      frame('add()', v('a', 'Int', '20'), v('b', 'Int', '22'), v('sum', 'Int', '42', 'updated')),
    ],
    heap: [heapBox('0', 'assigned')],
    processing: {
      kind: 'calculation',
      title: 'Calculation',
      inputs: [
        { name: 'a', value: '20' },
        { name: 'b', value: '22' },
      ],
      expression: 'a + b',
      outputs: [{ name: 'sum', value: '42' }],
    },
    output: [],
    trace: '**sum** = [[20]] + [[22]] = [[42]].',
  },
  {
    title: 'Return sum',
    line: 7,
    frames: [
      frame('main()', quiz(), exam(), flag('False'), pointer()),
      frame('add()', v('a', 'Int', '20'), v('b', 'Int', '22'), v('sum', 'Int', '42')),
    ],
    heap: [heapBox('0', 'assigned')],
    processing: {
      kind: 'calculation',
      title: 'Return',
      inputs: [{ name: 'sum', value: '42' }],
      expression: 'return sum',
      outputs: [{ name: 'returns', value: '42' }],
    },
    output: [],
    trace: '**add()** is finished and hands back [[42]]. Its frame is about to disappear.',
  },
  {
    title: 'Store the returned value',
    line: 20,
    frames: [frame('main()', quiz(), exam(), flag('False'), pointer())],
    heap: [heapBox('42', 'updated')],
    processing: {
      kind: 'calculation',
      title: 'Calculation',
      inputs: [{ name: 'returns', value: '42' }],
      expression: '*totalScore = 42',
      outputs: [{ name: '#1', value: '42' }],
    },
    output: [],
    trace: 'The **add()** frame is gone. The returned [[42]] is written into the heap box through **totalScore**.',
  },
  {
    title: 'Start the for loop',
    line: 23,
    frames: [mainAfterLoopInit('1', 'False', 'updated')],
    heap: [heapBox('42', 'assigned')],
    processing: {
      kind: 'loop',
      keyword: 'FOR',
      loopVariable: { name: 'round', value: '1' },
      iteration: 1,
      watching: [{ name: 'totalScore', value: '42' }],
      evaluated: '1 <= 2',
      result: true,
    },
    output: [],
    trace: 'The loop begins with **round** = [[1]]. Is [[1]] <= [[2]]? Yes, so the body runs.',
  },
  {
    title: 'Add 4 to totalScore',
    line: 24,
    frames: [mainAfterLoopInit('1', 'False')],
    heap: [heapBox('46', 'updated')],
    processing: {
      kind: 'calculation',
      title: 'Calculation',
      inputs: [{ name: '*totalScore', value: '42' }],
      expression: '42 + 4',
      outputs: [{ name: '#1', value: '46' }],
    },
    output: [],
    trace: 'Round 1: [[42]] + [[4]] = [[46]], saved back into the heap box.',
  },
  {
    title: 'Check the if condition',
    line: 26,
    frames: [mainAfterLoopInit('1', 'False')],
    heap: [heapBox('46', 'assigned')],
    processing: { kind: 'condition', keyword: 'IF', evaluated: '46 >= 50', result: false },
    output: [],
    trace: 'Is [[46]] >= [[50]]? No, so the computer skips the if-part and runs **else**.',
  },
  {
    title: 'Print "Not yet"',
    line: 30,
    frames: [mainAfterLoopInit('1', 'False')],
    heap: [heapBox('46', 'assigned')],
    processing: {
      kind: 'calculation',
      title: 'Print Output',
      inputs: [],
      expression: 'cout << "Not yet"',
      outputs: [{ name: 'console', value: 'Not yet' }],
    },
    output: ['Not yet'],
    trace: 'The console prints **Not yet**.',
  },
  {
    title: 'Loop again: round 2',
    line: 23,
    frames: [mainAfterLoopInit('2', 'False', 'updated')],
    heap: [heapBox('46', 'assigned')],
    processing: {
      kind: 'loop',
      keyword: 'FOR',
      loopVariable: { name: 'round', value: '2' },
      iteration: 2,
      watching: [{ name: 'totalScore', value: '46' }],
      evaluated: '2 <= 2',
      result: true,
    },
    output: ['Not yet'],
    trace: '**round++** makes **round** = [[2]]. Is [[2]] <= [[2]]? Yes, so round 2 starts.',
  },
  {
    title: 'Add 4 to totalScore',
    line: 24,
    frames: [mainAfterLoopInit('2', 'False')],
    heap: [heapBox('50', 'updated')],
    processing: {
      kind: 'calculation',
      title: 'Calculation',
      inputs: [{ name: '*totalScore', value: '46' }],
      expression: '46 + 4',
      outputs: [{ name: '#1', value: '50' }],
    },
    output: ['Not yet'],
    trace: 'Round 2: [[46]] + [[4]] = [[50]], saved back into the heap box.',
  },
  {
    title: 'Check the if condition',
    line: 26,
    frames: [mainAfterLoopInit('2', 'False')],
    heap: [heapBox('50', 'assigned')],
    processing: { kind: 'condition', keyword: 'IF', evaluated: '50 >= 50', result: true },
    output: ['Not yet'],
    trace: 'Is [[50]] >= [[50]]? Yes, so the if-part runs.',
  },
  {
    title: 'Set isPassed to true',
    line: 27,
    frames: [mainAfterLoopInit('2', 'True')].map((f) => ({
      ...f,
      variables: f.variables.map((variable) => (variable.name === 'isPassed' ? { ...variable, status: 'updated' as const } : variable)),
    })),
    heap: [heapBox('50', 'assigned')],
    processing: {
      kind: 'calculation',
      title: 'Update Variable',
      inputs: [],
      expression: 'isPassed = true',
      outputs: [{ name: 'isPassed', value: 'True' }],
    },
    output: ['Not yet'],
    trace: '**isPassed** flips from [[False]] to [[True]].',
  },
  {
    title: 'Print "Passed!"',
    line: 28,
    frames: [mainAfterLoopInit('2', 'True')],
    heap: [heapBox('50', 'assigned')],
    processing: {
      kind: 'calculation',
      title: 'Print Output',
      inputs: [],
      expression: 'cout << "Passed!"',
      outputs: [{ name: 'console', value: 'Passed!' }],
    },
    output: ['Not yet', 'Passed!'],
    trace: 'The console prints **Passed!**.',
  },
  {
    title: 'Loop ends',
    line: 23,
    frames: [mainAfterLoopInit('3', 'True', 'updated')],
    heap: [heapBox('50', 'assigned')],
    processing: {
      kind: 'loop',
      keyword: 'FOR',
      loopVariable: { name: 'round', value: '3' },
      iteration: 3,
      watching: [{ name: 'totalScore', value: '50' }],
      evaluated: '3 <= 2',
      result: false,
    },
    output: ['Not yet', 'Passed!'],
    trace: '**round++** makes **round** = [[3]]. Is [[3]] <= [[2]]? No, so the loop ends.',
  },
  {
    title: 'Free the heap memory',
    line: 35,
    frames: [mainAfterLoopInit('3', 'True')],
    heap: [heapBox('50', 'freed')],
    processing: {
      kind: 'calculation',
      title: 'Free Heap Memory',
      inputs: [{ name: 'totalScore', value: '→ #1' }],
      expression: 'delete totalScore',
      outputs: [{ name: '#1', value: 'freed' }],
    },
    output: ['Not yet', 'Passed!'],
    trace:
      '**delete** gives the heap box back. **totalScore** still remembers the old address, but it must not be used again.',
  },
  {
    title: 'Program finished',
    line: 36,
    frames: [],
    heap: [],
    processing: {
      kind: 'calculation',
      title: 'Return',
      inputs: [],
      expression: 'return 0',
      outputs: [{ name: 'exit code', value: '0' }],
    },
    output: ['Not yet', 'Passed!'],
    trace: '**main()** returns [[0]]. The stack is empty and no heap memory is left behind: no leaks!',
  },
]

export const SNAPSHOTS: StaticPreview[] = STEPS.map(({ title, ...step }, index) => ({
  ...step,
  snapshot: index + 1,
  totalSteps: STEPS.length,
  stepTitle: `Step ${index + 1}: ${title}`,
}))

export const getSnapshots = (fileId: string): StaticPreview[] | undefined =>
  fileId === DEMO_FILE_ID ? SNAPSHOTS : undefined
