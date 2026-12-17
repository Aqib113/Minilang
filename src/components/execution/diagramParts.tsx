import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { useDuration } from '../../state/usePlayback'
import { AnimatedText } from './AnimatedText'

const DIAMOND = 88

/** Rotated-square decision node. Its layout box is the inner square; the corners poke out into the margin. */
export function Diamond({ keyword, text, hot }: { keyword: string; text: string; hot: boolean }) {
  return (
    <div className="relative mx-[18px] my-[18px] shrink-0" style={{ width: DIAMOND, height: DIAMOND }}>
      <div
        className={cn(
          'absolute inset-0 rotate-45 rounded-lg border bg-raised/70 transition-shadow duration-300',
          hot ? 'border-accent shadow-[0_0_30px_-2px_var(--accent)]' : 'border-accent/40 shadow-[0_0_22px_-4px_var(--accent)]',
        )}
      />
      <div className="relative flex h-full flex-col items-center justify-center leading-tight">
        <span className="text-[10px] font-medium tracking-wider text-muted">{keyword}</span>
        <AnimatedText text={text} className={cn('whitespace-nowrap font-mono font-semibold', text.length > 12 ? 'text-[9px]' : 'text-[13px]')} />
      </div>
    </div>
  )
}

/** TRUE / FALSE / EXIT label at the end of a branch. */
export function BranchPill({ tone, active, children }: { tone: 'true' | 'false'; active: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        'flex h-9 w-[104px] shrink-0 items-center justify-center gap-1.5 rounded-full border font-mono text-[11px] font-semibold tracking-wide transition-all duration-300',
        tone === 'true' ? 'border-stack text-stack' : 'border-error/70 text-error',
        active && (tone === 'true' ? 'bg-stack/15 shadow-[0_0_14px_-4px_var(--stack)]' : 'bg-error/15 shadow-[0_0_14px_-4px_var(--error)]'),
        !active && 'opacity-40',
      )}
    >
      {children}
    </div>
  )
}

interface BranchLineProps {
  /** The way the arrow points, away from the diamond. */
  direction: 'left' | 'right'
  lit: boolean
  color: string
  /** Send the verdict dot along the line. */
  run: boolean
  seconds: number
}

/** A stretchy connector: dashed and dim until its branch is chosen, then solid with a travelling dot. */
export function BranchLine({ direction, lit, color, run, seconds }: BranchLineProps) {
  const right = direction === 'right'
  return (
    <div className="relative h-0 min-w-6 flex-1" style={{ opacity: lit ? 1 : 0.35, color }}>
      <div className={cn('absolute inset-x-0 top-0 border-t-2', lit ? 'border-solid' : 'border-dashed')} style={{ borderColor: color }} />
      <span
        className={cn('absolute top-[-6px] h-0 w-0 border-y-[6px] border-y-transparent', right ? 'right-0 border-l-[9px]' : 'left-0 border-r-[9px]')}
        style={right ? { borderLeftColor: color } : { borderRightColor: color }}
      />
      {run && (
        <motion.span
          className="absolute top-[-5px] -ml-[5px] h-2.5 w-2.5 rounded-full"
          style={{ background: color, boxShadow: `0 0 10px ${color}` }}
          initial={{ left: right ? '0%' : '100%' }}
          animate={{ left: right ? '100%' : '0%' }}
          transition={{ duration: seconds, ease: 'easeInOut' }}
        />
      )}
    </div>
  )
}

interface SlotChipProps {
  /** Flight target / origin id, e.g. `in:0`. */
  slot: string
  label: string
  display: string
  filled: boolean
  delay?: number
  big?: boolean
}

/** A small box inside the CPU. Operands land in these; results fly out of them. */
export function SlotChip({ slot, label, display, filled, delay = 0, big = false }: SlotChipProps) {
  const dur = useDuration()
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="h-2.5 font-mono text-[9px] leading-none text-accent">{label}</span>
      <div
        data-slot={slot}
        className={cn(
          'flex items-center justify-center rounded-md border-[1.5px] font-mono font-semibold transition-colors',
          big ? 'h-9 min-w-11 px-2 text-sm' : 'h-7 min-w-9 px-1.5 text-xs',
          filled ? 'border-accent bg-accent/10 shadow-[0_0_10px_-2px_var(--accent)]' : 'border-dashed border-line-strong',
        )}
      >
        <motion.span
          animate={{ scale: filled ? 1 : 0.4, opacity: filled ? 1 : 0 }}
          transition={{ duration: dur(0.25), delay: filled ? dur(delay) : 0 }}
        >
          {display}
        </motion.span>
      </div>
    </div>
  )
}
