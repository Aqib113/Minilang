import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { cn } from '../../lib/cn'
import type { Route } from '../../lib/choreography'
import type { Phase } from '../../lib/stepPlan'
import { useDuration } from '../../state/usePlayback'
import type { TraceSnapshot } from '../../types/trace'

const CAPTIONS: Record<Route, string> = {
  cpu: '',
  decide: '',
  spawn: 'No calculation needed. The value goes straight into memory.',
  copy: 'The value is copied, so the original stays unchanged.',
  input: 'Waiting for the user to type a value…',
  label: '',
}

/** For steps where the CPU has nothing to work out: just names the statement while memory does the work. */
export function StatementCard({ snapshot, route, phase }: { snapshot: TraceSnapshot; route: Route; phase: Phase }) {
  const dur = useDuration()
  const { action } = snapshot
  const done = phase === 'settled'
  const text =
    action.type === 'eval' && (phase === 'write' || phase === 'settled') ? (action.evaluated ?? action.expression) : action.expression

  return (
    <div className="flex min-h-[170px] flex-col items-center justify-center gap-3 px-6 py-4 text-center">
      <motion.div
        animate={{ scale: done ? 1 : [1, 1.04, 1] }}
        transition={{ duration: dur(0.8), repeat: done ? 0 : Infinity }}
        className="rounded-xl border border-accent/40 bg-raised/70 px-4 py-2 font-mono text-[15px] font-semibold shadow-[0_0_26px_-6px_var(--accent)]"
      >
        {text || '…'}
      </motion.div>
      {CAPTIONS[route] && <p className="max-w-xs text-xs text-muted">{CAPTIONS[route]}</p>}
      <Check size={16} className={cn('text-stack transition-opacity duration-300', done && route !== 'input' ? 'opacity-100' : 'opacity-0')} />
    </div>
  )
}
