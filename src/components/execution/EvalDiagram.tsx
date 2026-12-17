import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight, CircleX } from 'lucide-react'
import { cn } from '../../lib/cn'
import { formatScalar } from '../../lib/format'
import type { Phase } from '../../lib/stepPlan'
import { useDuration } from '../../state/usePlayback'
import type { EvalAction, TraceSnapshot } from '../../types/trace'
import { SlotChip } from './diagramParts'

function Arrow({ failed = false }: { failed?: boolean }) {
  const color = failed ? 'text-error' : 'text-stack'
  return (
    <>
      <ArrowDown size={14} className={cn(color, '@xl:hidden')} />
      <ArrowRight size={14} className={cn(color, 'hidden @xl:block')} />
    </>
  )
}

/** The CPU at work: operands → expression → results. Stacks vertically, spreads into a row when there is room. */
export function EvalDiagram({ snapshot, action, phase }: { snapshot: TraceSnapshot; action: EvalAction; phase: Phase }) {
  const dur = useDuration()
  const reading = phase === 'read'
  const failed = Boolean(snapshot.fault) && (phase === 'write' || phase === 'settled')
  const text = reading ? action.expression : (action.evaluated ?? action.expression)

  return (
    <div className="@container w-full">
      <div className="flex min-h-[170px] flex-col items-center justify-center gap-1.5 px-4 py-3 @xl:flex-row @xl:gap-3">
        {action.operands.length > 0 && (
          <>
            <div className="flex items-end gap-2.5 rounded-xl border border-line-strong bg-card px-3 py-1.5">
              {action.operands.map((operand, i) => (
                <SlotChip
                  key={i}
                  slot={`in:${i}`}
                  label={operand.label}
                  display={operand.display ?? formatScalar(operand.value)}
                  filled={!operand.from || !reading}
                  big
                />
              ))}
            </div>
            <Arrow />
          </>
        )}

        <motion.div
          animate={failed ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
          transition={{ duration: failed ? dur(0.5) : 0 }}
          className={cn(
            'rounded-xl border px-4 py-2 font-mono text-[15px] font-semibold transition-colors duration-300',
            failed
              ? 'border-error bg-error/10 text-error shadow-[0_0_26px_-4px_var(--error)]'
              : 'border-accent/40 bg-raised/70 shadow-[0_0_26px_-6px_var(--accent)]',
            phase === 'think' && !failed && 'border-accent shadow-[0_0_30px_-3px_var(--accent)]',
          )}
        >
          {text}
        </motion.div>

        {(action.results.length > 0 || failed) && <Arrow failed={failed} />}

        {failed ? (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: dur(0.3) }}>
            <CircleX size={30} className="text-error" />
          </motion.div>
        ) : (
          <div className="flex items-end gap-3">
            {action.results.map((result, j) => (
              <SlotChip
                key={j}
                slot={`out:${j}`}
                label={result.label}
                display={result.display ?? formatScalar(result.value)}
                filled={phase !== 'read'}
                delay={phase === 'think' ? 0.35 : 0}
                big
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
