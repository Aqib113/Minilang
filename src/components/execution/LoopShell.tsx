import { AnimatePresence, motion } from 'framer-motion'
import { Repeat } from 'lucide-react'
import { findNode, nodeDisplay } from '../../lib/nodes'
import { useSettings } from '../../state/useSettings'
import { useDuration, usePlayback } from '../../state/usePlayback'
import { BranchDiagram } from './BranchDiagram'

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * The loop as one entity. While a loop is running it lives in the corner of the Processing Unit as a small ball.
 * Each time the loop condition is checked, the ball swells into a panel that covers the Processing Unit,
 * shows the check, and shrinks back (loop continues) or pops away (loop is over).
 */
export function LoopShell() {
  const { loop, snapshot, phase, plan, speed, token } = usePlayback()
  const { settings } = useSettings()
  const dur = useDuration()
  const open = loop.open

  const counter = open && snapshot ? findNode(snapshot, open.loop.counter.node) : undefined
  const counterText = counter && snapshot ? nodeDisplay(counter, snapshot, settings.showVirtualAddresses) : undefined

  return (
    <>
      {loop.active && (
        <motion.div
          key="ball"
          title={`Loop running · iteration ${loop.active.iteration}`}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: dur(0.4), ease: EASE }}
          className="absolute right-[10px] top-[7px] z-10 flex h-[30px] w-[30px] items-center justify-center rounded-full border border-accent bg-[radial-gradient(circle_at_30%_30%,color-mix(in_srgb,var(--accent)_45%,var(--exec-card)),var(--exec-card))] text-accent shadow-[0_0_14px_-2px_var(--accent)]"
        >
          <Repeat size={14} />
          <span className="absolute -bottom-1.5 -left-1.5 min-w-4 rounded-full border border-line-strong bg-panel px-1 text-center font-mono text-[9px] leading-4 text-fg">
            {loop.active.iteration}
          </span>
        </motion.div>
      )}

      {loop.ending && (
        <motion.div
          key={`pop-${token}`}
          aria-hidden
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.4, 1.15, 0], opacity: [0, 1, 0] }}
          transition={{ duration: dur(0.8), ease: 'easeInOut' }}
          className="absolute right-[10px] top-[7px] z-10 flex h-[30px] w-[30px] items-center justify-center rounded-full border border-error bg-error/20 text-error"
        >
          <Repeat size={14} />
        </motion.div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            key="overlay"
            initial={{ scale: 0.07, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.07, opacity: 0 }}
            transition={{ duration: dur(0.5), ease: EASE }}
            className="absolute inset-0 z-20 flex origin-[calc(100%-25px)_22px] flex-col overflow-hidden rounded-xl border-2 border-accent bg-card shadow-[0_0_40px_-8px_var(--accent)]"
          >
            <div className="flex h-11 shrink-0 items-center gap-3 border-b border-line-strong px-5">
              <Repeat size={15} className="text-accent" />
              <h3 className="text-[15px] font-semibold">Loop check</h3>
            </div>
            <motion.div
              className="flex flex-1 items-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: dur(0.25), delay: dur(0.2) }}
            >
              <BranchDiagram action={open} variant="loop" phase={phase} seconds={(plan?.write ?? 0) / speed / 1000} counterText={counterText} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
