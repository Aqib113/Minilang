import { ArrowDown, Check, Repeat, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { formatScalar } from '../../lib/format'
import type { Phase } from '../../lib/stepPlan'
import type { DecideAction } from '../../types/trace'
import { AnimatedText } from './AnimatedText'
import { BranchLine, BranchPill, Diamond, SlotChip } from './diagramParts'

interface BranchDiagramProps {
  action: DecideAction
  /** `loop` is the check shown in the loop overlay; `if` is a plain condition. */
  variant: 'if' | 'loop'
  /** Passed in (not read from context) so a closing overlay keeps showing what it showed. */
  phase: Phase
  /** Length of the verdict animation in seconds. */
  seconds: number
  /** Current value of the loop counter, e.g. `1`. */
  counterText?: string
}

const GREEN = 'var(--stack)'
const RED = 'var(--error)'

/** Operands go into the diamond, the diamond decides, and the verdict walks down its branch. */
export function BranchDiagram({ action, variant, phase, seconds, counterText }: BranchDiagramProps) {
  const reading = phase === 'read'
  const decided = phase === 'write' || phase === 'settled'
  const taken = action.result
  const loop = action.loop
  const isLoop = variant === 'loop'

  return (
    <div className="@container w-full">
      <div className="flex min-h-[215px] flex-col items-center justify-center gap-1 px-4 py-3">
        {isLoop && loop && (
          <div className="mb-1 flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 rounded-full border border-line-strong bg-trace px-3 py-1 font-mono text-[13px] font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {loop.counter.label} = <AnimatedText text={counterText ?? '?'} />
            </span>
            <span className="rounded-full border border-line-strong bg-trace px-2.5 py-1 text-[10px] font-medium">
              Iteration #{loop.iteration}
            </span>
            {loop.iteration > 1 && (
              <span
                className={cn(
                  'flex items-center gap-1 rounded-full border border-stack/60 px-2 py-1 font-mono text-[10px] text-stack transition-opacity',
                  reading ? 'animate-pulse' : 'opacity-60',
                )}
              >
                <Repeat size={10} /> re-check
              </span>
            )}
          </div>
        )}

        <div className="flex items-end gap-2.5">
          {action.operands.map((operand, i) => (
            <SlotChip
              key={i}
              slot={`in:${i}`}
              label={operand.label}
              display={operand.display ?? formatScalar(operand.value)}
              filled={!operand.from || !reading}
            />
          ))}
        </div>
        <ArrowDown size={14} className={cn('transition-colors', reading ? 'text-faint' : 'text-accent')} />

        <div className="flex w-full items-center">
          <BranchPill tone="false" active={decided && !taken}>
            <X size={14} /> {isLoop ? 'EXIT LOOP' : 'FALSE'}
          </BranchPill>
          <BranchLine direction="left" lit={decided && !taken} color={RED} run={phase === 'write' && !taken} seconds={seconds} />
          <Diamond keyword={action.construct.toUpperCase()} text={reading ? action.expression : action.evaluated} hot={phase === 'think'} />
          <BranchLine direction="right" lit={decided && taken} color={GREEN} run={phase === 'write' && taken} seconds={seconds} />
          <BranchPill tone="true" active={decided && taken}>
            <Check size={14} /> {isLoop ? 'RUN BODY' : 'TRUE'}
          </BranchPill>
        </div>
      </div>
    </div>
  )
}
