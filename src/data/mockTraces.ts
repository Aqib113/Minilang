import type { DecideAction, EvalAction, EvalResult, EvalVerb, InputAction, Operand, Trace } from '../types/trace'
import { CONSOLE_NODE, heapNodeId, varNodeId } from '../types/trace'
import { DEMO_FILE_ID, FAULT_FILE_ID, INPUT_FILE_ID } from './sampleFiles'
import { TraceBuilder } from './traceBuilder'

// Small constructors that keep the scripts below readable.
const read = (label: string, value: Operand['value'], from?: string, display?: string): Operand => ({ label, value, from, display })
const lit = (value: Operand['value'], label = ''): Operand => ({ label, value })
const give = (label: string, value: EvalResult['value'], to?: string, display?: string, from?: string): EvalResult => ({
  label,
  value,
  to,
  display,
  from,
})
const evaluate = (
  verb: EvalVerb,
  expression: string,
  evaluated: string | undefined,
  operands: Operand[],
  results: EvalResult[],
): EvalAction => ({ type: 'eval', verb, expression, evaluated, operands, results })
const input = (label: string, value: InputAction['value'], to: string): InputAction => ({
  type: 'input',
  expression: `cin >> ${label}`,
  label,
  value,
  to,
})
const decide = (
  construct: DecideAction['construct'],
  expression: string,
  evaluated: string,
  operands: Operand[],
  result: boolean,
  loop?: DecideAction['loop'],
): DecideAction => ({ type: 'decide', construct, expression, evaluated, operands, result, loop })

function buildDemoTrace(): Trace {
  const b = new TraceBuilder(DEMO_FILE_ID)
  const MAIN = 'main#1'
  const ADD = 'add#2'
  const quiz = varNodeId(MAIN, 'quiz')
  const exam = varNodeId(MAIN, 'exam')
  const isPassed = varNodeId(MAIN, 'isPassed')
  const totalScore = varNodeId(MAIN, 'totalScore')
  const round = varNodeId(MAIN, 'round')
  const H1 = heapNodeId('h1')
  const loopInfo = (iteration: number) => ({ id: 'for@23', counter: { label: 'round', node: round }, iteration })

  b.pushFrame(MAIN, 'main')
  b.snap({
    line: 10,
    title: 'Program starts',
    narration: 'The program starts in **main()**. It gets its own area on the stack.',
    action: evaluate('enter', 'main()', undefined, [], []),
  })

  b.declare(MAIN, 'quiz', 'int', 20)
  b.snap({
    line: 12,
    title: 'Create quiz',
    narration: 'A box named **quiz** is created and stores [[20]].',
    action: evaluate('declare', 'int quiz = 20', undefined, [lit(20)], [give('quiz', 20, quiz)]),
  })

  b.declare(MAIN, 'exam', 'int')
  b.snap({
    line: 13,
    title: 'Create exam',
    narration: '**exam** is created, but it has no value yet. Its box is dashed.',
    action: evaluate('declare', 'int exam', undefined, [], []),
  })

  b.print('Enter exam score: ')
  b.snap({
    line: 14,
    title: 'Ask for the exam score',
    narration: 'The program asks the user a question.',
    action: evaluate(
      'print',
      'cout << "Enter exam score: "',
      undefined,
      [lit('Enter exam score: ')],
      [give('console', 'Enter exam score: ', CONSOLE_NODE, 'Enter exam score:')],
    ),
  })

  b.set(MAIN, 'exam', 22)
  b.snap({
    line: 15,
    title: 'Read exam from the user',
    narration: 'The program waits for the user. The typed value goes straight into **exam**: [[22]].',
    action: input('exam', 22, exam),
  })

  b.declare(MAIN, 'isPassed', 'bool', false)
  b.snap({
    line: 16,
    title: 'Create isPassed',
    narration: '**isPassed** is a bool, so it can only be [[True]] or [[False]]. It starts as [[False]].',
    action: evaluate('declare', 'bool isPassed = false', undefined, [lit(false)], [give('isPassed', false, isPassed)]),
  })

  b.alloc({ id: 'h1', label: '#1', address: '0xheap01', type: 'int', value: 0 })
  b.declare(MAIN, 'totalScore', 'ptr', undefined, 'h1')
  b.snap({
    line: 19,
    title: 'Allocate on the heap',
    narration: '**new** reserves a box on the heap. **totalScore** is a pointer: the arrow shows where that box lives.',
    action: evaluate(
      'alloc',
      'new int(0)',
      undefined,
      [lit(0)],
      [give('#1', 0, H1), give('totalScore', null, totalScore, '→ #1', H1)],
    ),
  })

  b.pushFrame(ADD, 'add')
  b.declare(ADD, 'a', 'int', 20)
  b.declare(ADD, 'b', 'int', 22)
  b.snap({
    line: 22,
    title: 'Call add(quiz, exam)',
    narration: 'A new frame **add()** appears on top of **main()**. The values [[20]] and [[22]] are copied into **a** and **b**.',
    action: evaluate(
      'call',
      'add(quiz, exam)',
      'add(20, 22)',
      [read('quiz', 20, quiz), read('exam', 22, exam)],
      [give('a', 20, varNodeId(ADD, 'a')), give('b', 22, varNodeId(ADD, 'b'))],
    ),
  })

  b.declare(ADD, 'sum', 'int', 42)
  b.snap({
    line: 6,
    title: 'Add a and b',
    narration: '**sum** = [[20]] + [[22]] = [[42]].',
    action: evaluate(
      'declare',
      'sum = a + b',
      'sum = 20 + 22',
      [read('a', 20, varNodeId(ADD, 'a')), read('b', 22, varNodeId(ADD, 'b'))],
      [give('sum', 42, varNodeId(ADD, 'sum'))],
    ),
  })

  b.setHeap('h1', 42)
  b.snap({
    line: 7,
    title: 'Return sum',
    narration: '**add()** hands its answer, [[42]], back to the caller. It is stored in the heap box.',
    action: evaluate(
      'return',
      'return sum',
      'return 42',
      [read('sum', 42, varNodeId(ADD, 'sum'))],
      [give('returned', 42, H1, undefined, varNodeId(ADD, 'sum'))],
    ),
  })

  b.popFrame()
  b.snap({
    line: 22,
    title: 'Leave add()',
    narration: '**add()** is finished, so its frame and everything inside it disappear.',
    action: evaluate('leave', 'add() ends', undefined, [], []),
  })

  b.declare(MAIN, 'round', 'int', 1)
  b.snap({
    line: 25,
    title: 'Start the loop',
    narration: 'The loop gets its own counter, **round**, starting at [[1]].',
    action: evaluate('declare', 'int round = 1', undefined, [lit(1)], [give('round', 1, round)]),
  })

  b.snap({
    line: 25,
    title: 'Loop check, round 1',
    narration: 'Is [[1]] <= [[2]]? Yes, so the body runs.',
    action: decide('for', 'round <= 2', '1 <= 2', [read('round', 1, round)], true, loopInfo(1)),
  })

  b.setHeap('h1', 46)
  b.snap({
    line: 26,
    title: 'Add 4 to the heap box',
    narration: '[[42]] + [[4]] = [[46]], saved back into the heap box.',
    action: evaluate(
      'compute',
      '*totalScore + 4',
      '42 + 4',
      [read('*totalScore', 42, H1)],
      [give('#1', 46, H1)],
    ),
  })

  b.snap({
    line: 28,
    title: 'If check, round 1',
    narration: 'Is [[46]] >= [[50]]? No, so the **else** part runs.',
    action: decide('if', '*totalScore >= 50', '46 >= 50', [read('*totalScore', 46, H1)], false),
  })

  b.print('Not yet')
  b.snap({
    line: 32,
    title: 'Print "Not yet"',
    narration: 'The console shows **Not yet**.',
    action: evaluate('print', 'cout << "Not yet"', undefined, [lit('Not yet')], [give('console', 'Not yet', CONSOLE_NODE, 'Not yet')]),
  })

  b.set(MAIN, 'round', 2)
  b.snap({
    line: 25,
    title: 'Next round: round++',
    narration: '**round++** adds 1: [[1]] + [[1]] = [[2]].',
    action: evaluate('compute', 'round++', '1 + 1', [read('round', 1, round)], [give('round', 2, round)]),
  })

  b.snap({
    line: 25,
    title: 'Loop check, round 2',
    narration: 'Is [[2]] <= [[2]]? Yes, so the body runs again.',
    action: decide('for', 'round <= 2', '2 <= 2', [read('round', 2, round)], true, loopInfo(2)),
  })

  b.setHeap('h1', 50)
  b.snap({
    line: 26,
    title: 'Add 4 to the heap box',
    narration: '[[46]] + [[4]] = [[50]].',
    action: evaluate(
      'compute',
      '*totalScore + 4',
      '46 + 4',
      [read('*totalScore', 46, H1)],
      [give('#1', 50, H1)],
    ),
  })

  b.snap({
    line: 28,
    title: 'If check, round 2',
    narration: 'Is [[50]] >= [[50]]? Yes, so the if-part runs.',
    action: decide('if', '*totalScore >= 50', '50 >= 50', [read('*totalScore', 50, H1)], true),
  })

  b.set(MAIN, 'isPassed', true)
  b.snap({
    line: 29,
    title: 'Set isPassed',
    narration: '**isPassed** flips from [[False]] to [[True]].',
    action: evaluate('assign', 'isPassed = true', undefined, [lit(true)], [give('isPassed', true, isPassed)]),
  })

  b.print('Passed!')
  b.snap({
    line: 30,
    title: 'Print "Passed!"',
    narration: 'The console shows **Passed!**.',
    action: evaluate('print', 'cout << "Passed!"', undefined, [lit('Passed!')], [give('console', 'Passed!', CONSOLE_NODE, 'Passed!')]),
  })

  b.set(MAIN, 'round', 3)
  b.snap({
    line: 25,
    title: 'Next round: round++',
    narration: '**round++** makes **round** = [[3]].',
    action: evaluate('compute', 'round++', '2 + 1', [read('round', 2, round)], [give('round', 3, round)]),
  })

  b.snap({
    line: 25,
    title: 'Loop check, round 3',
    narration: 'Is [[3]] <= [[2]]? No, so the loop ends.',
    action: decide('for', 'round <= 2', '3 <= 2', [read('round', 3, round)], false, loopInfo(3)),
  })

  b.removeVariable(MAIN, 'round')
  b.free('h1')
  b.snap({
    line: 37,
    title: 'Free the heap box',
    narration: '**round** is gone with the loop. **delete** gives the heap box back; **totalScore** must not be used again.',
    action: evaluate(
      'free',
      'delete totalScore',
      undefined,
      [read('totalScore', null, totalScore, '→ #1')],
      [give('#1', 'freed', H1, 'freed')],
    ),
  })

  b.popFrame()
  b.clearHeap()
  b.snap({
    line: 38,
    title: 'Program ends',
    narration: '**main()** returns [[0]]. The stack is empty and nothing is left on the heap: no leaks!',
    action: evaluate('exit', 'return 0', undefined, [lit(0)], [give('exit code', 0)]),
  })

  return b.build('finished')
}

function buildFaultTrace(): Trace {
  const b = new TraceBuilder(FAULT_FILE_ID)
  const MAIN = 'main#1'
  const total = varNodeId(MAIN, 'total')
  const people = varNodeId(MAIN, 'people')

  b.pushFrame(MAIN, 'main')
  b.snap({
    line: 4,
    title: 'Program starts',
    narration: 'The program starts in **main()**.',
    action: evaluate('enter', 'main()', undefined, [], []),
  })

  b.declare(MAIN, 'total', 'int', 10)
  b.snap({
    line: 5,
    title: 'Create total',
    narration: '**total** stores [[10]].',
    action: evaluate('declare', 'int total = 10', undefined, [lit(10)], [give('total', 10, total)]),
  })

  b.declare(MAIN, 'people', 'int', 0)
  b.snap({
    line: 6,
    title: 'Create people',
    narration: '**people** stores [[0]].',
    action: evaluate('declare', 'int people = 0', undefined, [lit(0)], [give('people', 0, people)]),
  })

  b.declare(MAIN, 'share', 'int')
  b.snap({
    line: 7,
    title: 'Divide total by people',
    narration: 'The CPU tries to work out [[10]] ÷ [[0]].',
    action: evaluate(
      'declare',
      'share = total / people',
      'share = 10 / 0',
      [read('total', 10, total), read('people', 0, people)],
      [],
    ),
    fault: {
      kind: 'division-by-zero',
      line: 7,
      message: 'You cannot divide a number by zero.',
      fix: 'Check that people is not 0 before dividing, for example with an if.',
      nodes: [people],
    },
  })

  return b.build('fault')
}

function buildInputTrace(): Trace {
  const b = new TraceBuilder(INPUT_FILE_ID)
  const MAIN = 'main#1'
  const score = varNodeId(MAIN, 'score')
  const bonus = varNodeId(MAIN, 'bonus')

  b.pushFrame(MAIN, 'main')
  b.snap({
    line: 4,
    title: 'Program starts',
    narration: 'The program starts in **main()**.',
    action: evaluate('enter', 'main()', undefined, [], []),
  })

  b.declare(MAIN, 'score', 'int')
  b.snap({
    line: 5,
    title: 'Create score',
    narration: '**score** is created, but it has no value yet. Its box is dashed.',
    action: evaluate('declare', 'int score', undefined, [], []),
  })

  b.print('Enter your score: ')
  b.snap({
    line: 6,
    title: 'Ask for the score',
    narration: 'The program asks the user a question.',
    action: evaluate('print', 'cout << "Enter your score: "', undefined, [lit('Enter your score: ')], [give('console', 'Enter your score: ', CONSOLE_NODE, 'Enter your score:')]),
  })

  b.set(MAIN, 'score', 85)
  b.snap({
    line: 7,
    title: 'Read the answer',
    narration: 'The program waits for the user. The typed value goes straight into **score**: [[85]].',
    action: input('score', 85, score),
  })

  b.declare(MAIN, 'bonus', 'int', 90)
  b.snap({
    line: 8,
    title: 'Add the bonus',
    narration: '**bonus** = [[85]] + [[5]] = [[90]].',
    action: evaluate('declare', 'bonus = score + 5', 'bonus = 85 + 5', [read('score', 85, score)], [give('bonus', 90, bonus)]),
  })

  b.print('90')
  b.snap({
    line: 9,
    title: 'Print bonus',
    narration: 'The console shows the value of **bonus**: [[90]].',
    action: evaluate('print', 'cout << bonus', 'cout << 90', [read('bonus', 90, bonus)], [give('console', 90, CONSOLE_NODE, '90')]),
  })

  b.popFrame()
  b.snap({
    line: 10,
    title: 'Program ends',
    narration: '**main()** returns [[0]]. The stack is empty.',
    action: evaluate('exit', 'return 0', undefined, [], []),
  })

  return b.build('finished')
}

const TRACE_BUILDERS: Record<string, () => Trace> = {
  [INPUT_FILE_ID]: buildInputTrace,
  [DEMO_FILE_ID]: buildDemoTrace,
  [FAULT_FILE_ID]: buildFaultTrace,
}

const cache = new Map<string, Trace>()

/** Stage 2 mock lookup. Stage 3 replaces this with the execution service. */
export function getTraceForFile(fileId: string): Trace | undefined {
  const build = TRACE_BUILDERS[fileId]
  if (!build) return undefined
  if (!cache.has(fileId)) cache.set(fileId, build())
  return cache.get(fileId)
}
