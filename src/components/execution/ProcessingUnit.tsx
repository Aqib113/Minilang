import { AnimatePresence, motion } from 'framer-motion'
import { Zap } from 'lucide-react'
import { cn } from '../../lib/cn'
import { asLoopCheck } from '../../lib/loops'
import { useDuration, usePlayback } from '../../state/usePlayback'
import type { EvalVerb } from '../../types/trace'
import { BranchDiagram } from './BranchDiagram'
import { EvalDiagram } from './EvalDiagram'
import { LoopShell } from './LoopShell'
import { StatementCard } from './StatementCard'

const VERB_TITLES: Record<EvalVerb, string> = {
  enter: 'Start Function',
  declare: 'Create Variable',
  assign: 'Update Variable',
  compute: 'Calculation',
  call: 'Function Call',
  return: 'Return',
  alloc: 'Allocate on Heap',
  free: 'Free Heap Memory',
  print: 'Print Output',
  leave: 'Leave Function',
  exit: 'Program Ends',
}

export function ProcessingUnit() {
  const { snapshot, phase, plan, speed, faultRevealed } = usePlayback()
  const dur = useDuration()
  const action = snapshot?.action
  const route = plan?.route
  const loopCheck = asLoopCheck(snapshot)

  const title = !action
    ? 'Waiting…'
    : faultRevealed
      ? 'Something went wrong'
      : action.type === 'decide'
        ? loopCheck
          ? 'Loop'
          : 'Condition Decision'
        : action.type === 'input'
          ? 'Read Input'
          : VERB_TITLES[action.verb]

  // What this step shows in the body. A loop check is shown by the loop overlay instead.
  const content =
    !snapshot || !action || !route || phase === 'tidy' || loopCheck ? null : route === 'cpu' && action.type === 'eval' ? (
      <EvalDiagram snapshot={snapshot} action={action} phase={phase} />
    ) : action.type === 'decide' ? (
      <BranchDiagram action={action} variant="if" phase={phase} seconds={(plan?.write ?? 0) / speed / 1000} />
    ) : (
      <StatementCard snapshot={snapshot} route={route} phase={phase} />
    )

  return (
    <section
      className={cn(
        'flex min-h-[330px] flex-1 flex-col rounded-2xl border bg-card p-3 transition-colors duration-300',
        faultRevealed ? 'border-error/60' : 'border-accent/40',
      )}
    >
      <h2 className="flex shrink-0 items-center gap-2 px-1 text-xs font-medium text-muted">
        <Zap size={13} className="text-accent" />
        Processing Unit
      </h2>

      <div className="relative mt-2.5 flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-line-strong bg-exec/50">
          <div className="flex h-11 shrink-0 items-center gap-3 border-b border-line-strong px-5 pr-12">
            <span className={cn('h-2 w-2 rounded-full transition-colors', faultRevealed ? 'bg-error' : 'bg-accent')} />
            <h3 className="text-[15px] font-semibold">{title}</h3>
          </div>

          <div className="relative min-h-[215px] flex-1">
            {!snapshot && (
              <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-xs text-faint">
                The CPU is idle. The first instruction will appear here.
              </p>
            )}
            <AnimatePresence initial={false} mode="popLayout">
              {content && (
                <motion.div
                  key={snapshot?.index}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: dur(0.25) } }}
                  transition={{ duration: dur(0.3), ease: 'easeOut' }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  {content}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <LoopShell />
      </div>
    </section>
  )
}
