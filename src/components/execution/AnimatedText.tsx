import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '../../lib/cn'
import { useDuration } from '../../state/usePlayback'

/** Text whose old value pops out and new value pops in whenever it changes. */
export function AnimatedText({ text, className }: { text: string; className?: string }) {
  const dur = useDuration()
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={text}
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.5 }}
        transition={{ duration: dur(0.28) }}
        className={cn('inline-block', className)}
      >
        {text}
      </motion.span>
    </AnimatePresence>
  )
}
