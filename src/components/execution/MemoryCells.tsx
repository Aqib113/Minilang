import { motion } from 'framer-motion'
import { useInspector } from '../../features/inspector/useInspector'
import { cn } from '../../lib/cn'
import { heapDisplay, typeLabel, variableDisplay } from '../../lib/format'
import { useDuration } from '../../state/usePlayback'
import type { HeapBlock, Variable } from '../../types/trace'
import { AnimatedText } from './AnimatedText'

const SHAKE = [0, -7, 7, -5, 5, 0]

// Opaque tints so pointer arrows drawn underneath never show through the boxes.
const FILLED = 'border-accent bg-[color-mix(in_srgb,var(--accent)_12%,var(--exec-card))] shadow-[0_0_12px_-3px_var(--accent)]'
const EMPTY = 'border-dashed border-line-strong bg-card text-faint'
const FAULTY = 'border-error bg-[color-mix(in_srgb,var(--error)_16%,var(--exec-card))] text-error shadow-[0_0_18px_-1px_var(--error)]'

interface CellState {
  /** Being read by the CPU right now. */
  reading: boolean
  /** Just received a new value. */
  changed: boolean
  /** Caused a runtime error. */
  faulty: boolean
  /** How many times the value has changed so far (shows a small badge from 2). */
  changes: number
}

function ChangesBadge({ changes }: { changes: number }) {
  if (changes < 2) return null
  return (
    <span
      title="Hover or right-click to see earlier values"
      className="absolute -right-2 -top-2 z-20 rounded-full border border-line-strong bg-panel px-1 font-mono text-[9px] leading-4 text-muted"
    >
      ×{changes}
    </span>
  )
}

interface VariableBoxProps extends CellState {
  variable: Variable
  heap: HeapBlock[]
  showAddresses: boolean
}

export function VariableBox({ variable, heap, showAddresses, reading, changed, faulty, changes }: VariableBoxProps) {
  const { bind } = useInspector()
  const dur = useDuration()
  const display = variableDisplay(variable, heap, showAddresses)
  const empty = !variable.initialized
  const isPointer = variable.type === 'ptr'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: reading ? 1.08 : 1 }}
      exit={{ opacity: 0, scale: 0.3, transition: { duration: dur(0.45), ease: 'easeIn' } }}
      transition={{ duration: dur(0.3) }}
      className="flex flex-col items-center gap-1.5"
    >
      <span className={cn('font-mono text-[11px]', faulty ? 'text-error' : 'text-accent')}>{variable.name}</span>
      <motion.div
        data-node={variable.id}
        {...bind(variable.id)}
        animate={faulty ? { x: SHAKE } : { x: 0 }}
        transition={{ duration: faulty ? dur(0.5) : 0 }}
        className={cn(
          'relative z-10 flex h-12 min-w-14 cursor-help flex-col items-center justify-center rounded-lg border-[1.5px] px-2.5 outline-none transition-[border-color,box-shadow] focus-visible:ring-2 focus-visible:ring-accent',
          faulty ? FAULTY : empty ? EMPTY : FILLED,
          reading && 'ring-2 ring-accent/70',
          changed && 'ml-glow-pulse',
          isPointer && !empty && 'text-heap',
        )}
      >
        <ChangesBadge changes={changes} />
        <AnimatedText text={display} className="font-mono text-[15px] font-semibold leading-tight" />
        <span className={cn('text-[8px] leading-none', faulty ? 'text-error/80' : 'text-stack')}>{typeLabel(variable.type)}</span>
      </motion.div>
    </motion.div>
  )
}

interface HeapCellProps extends CellState {
  block: HeapBlock
  showAddress: boolean
}

export function HeapCell({ block, showAddress, reading, changed, faulty, changes }: HeapCellProps) {
  const { bind } = useInspector()
  const dur = useDuration()
  const id = `heap:${block.id}`
  const freed = block.status === 'freed'
  const empty = !block.initialized
  const text = heapDisplay(block)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: reading ? 1.08 : 1 }}
      exit={{ opacity: 0, scale: 0.3, transition: { duration: dur(0.45), ease: 'easeIn' } }}
      transition={{ duration: dur(0.35) }}
      className="flex flex-col items-center gap-1.5"
    >
      <span className={cn('font-mono text-[11px]', freed ? 'text-warn' : 'text-heap')}>
        {block.label}
        {freed && ' (freed)'}
      </span>
      <motion.div
        data-node={id}
        {...bind(id)}
        animate={faulty ? { x: SHAKE } : { x: 0 }}
        transition={{ duration: faulty ? dur(0.5) : 0 }}
        className={cn(
          'relative z-10 flex h-12 min-w-14 cursor-help flex-col items-center justify-center rounded-lg border-[1.5px] px-2.5 outline-none transition-[border-color,box-shadow] focus-visible:ring-2 focus-visible:ring-heap',
          faulty
            ? FAULTY
            : freed
              ? 'border-dashed border-warn/70 bg-card text-faint'
              : empty
                ? 'border-dashed border-heap/60 bg-card text-faint'
                : 'border-heap bg-[color-mix(in_srgb,var(--heap)_14%,var(--exec-card))] shadow-[0_0_12px_-3px_var(--heap)]',
          reading && 'ring-2 ring-heap/70',
          changed && 'ml-glow-pulse',
        )}
      >
        <ChangesBadge changes={changes} />
        <span className={cn('flex items-center gap-1 font-mono text-[15px] font-semibold leading-tight', freed && 'line-through')}>
          [<AnimatedText text={text} />]
        </span>
        <span className={cn('text-[8px] leading-none', freed ? 'text-warn/80' : 'text-heap/80')}>{typeLabel(block.type)}</span>
      </motion.div>
      {showAddress && <span className="font-mono text-[9px] text-heap/70">{block.address}</span>}
    </motion.div>
  )
}
