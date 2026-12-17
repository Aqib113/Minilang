import { AnimatePresence, motion } from 'framer-motion'
import { Fragment } from 'react'
import { cn } from '../../lib/cn'
import { useDuration, usePlayback } from '../../state/usePlayback'
import { CONSOLE_NODE } from '../../types/trace'

function renderTrace(text: string) {
  return text.split(/(\*\*.+?\*\*|\[\[.+?\]\])/g).map((part, index) => {
    if (part.startsWith('**')) return <strong key={index} className="font-bold text-fg">{part.slice(2, -2)}</strong>
    if (part.startsWith('[[')) return <span key={index} className="font-semibold text-stack">{part.slice(2, -2)}</span>
    return <Fragment key={index}>{part}</Fragment>
  })
}

export function TraceBar() {
  const { snapshot, phase, faultRevealed } = usePlayback()
  const dur = useDuration()
  const fault = faultRevealed ? snapshot?.fault : undefined

  // A printed line appears in the console only once its value has flown in.
  const printing = snapshot?.action.type === 'eval' && snapshot.action.results.some((result) => result.to === CONSOLE_NODE)
  const lines = snapshot ? (printing && phase !== 'settled' ? snapshot.output.slice(0, -1) : snapshot.output) : []

  return (
    <footer
      className={cn(
        'shrink-0 border-t bg-trace px-5 py-2.5 font-mono text-xs leading-relaxed transition-colors duration-300',
        fault ? 'border-error/50' : 'border-line',
      )}
    >
      <div data-node={CONSOLE_NODE} className="mb-1 flex min-h-5 items-baseline gap-2 text-muted">
        <span className="font-bold text-accent">Output:</span>
        {lines.length === 0 && <span className="text-faint">–</span>}
        <AnimatePresence initial={false}>
          {lines.map((line, i) => (
            <motion.span
              key={`${i}-${line}`}
              initial={{ opacity: 0, y: 8, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: dur(0.3) }}
              className="rounded bg-chrome px-1.5 text-fg"
            >
              {line}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={snapshot?.index ?? -1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: dur(0.2) }}
          className={fault ? 'text-error' : 'text-muted'}
        >
          <span className={cn('font-bold', fault ? 'text-error' : 'text-accent')}>{fault ? 'Error:' : 'Trace:'}</span>{' '}
          {snapshot ? renderTrace(snapshot.narration) : 'Nothing has run yet.'}
          {fault && (
            <>
              {' '}
              {fault.message} <span className="font-bold">Fix:</span> {fault.fix}
            </>
          )}
        </motion.p>
      </AnimatePresence>
    </footer>
  )
}
