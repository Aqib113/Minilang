import type { CSSProperties, ReactNode } from 'react'
import { cn } from '../../lib/cn'

/** Rotated-square decision node shared by the loop and condition diagrams. */
export function Diamond({ keyword, text, cx, cy }: { keyword: string; text: string; cx: number; cy: number }) {
  return (
    <div className="absolute" style={{ left: cx - 38, top: cy - 38, width: 76, height: 76 }}>
      <div className="absolute inset-0 rotate-45 rounded-lg border border-accent/40 bg-raised/70 shadow-[0_0_26px_-4px_var(--accent)]" />
      <div className="relative flex h-full flex-col items-center justify-center leading-tight">
        <span className="text-[10px] font-medium tracking-wider text-muted">{keyword}</span>
        <span className="font-mono text-[13px] font-semibold">{text}</span>
      </div>
    </div>
  )
}

export function Pill({
  children,
  tone,
  active = true,
  style,
}: {
  children: ReactNode
  tone: 'true' | 'false' | 'neutral'
  active?: boolean
  style?: CSSProperties
}) {
  return (
    <div
      style={style}
      className={cn(
        'absolute flex items-center justify-center gap-1.5 rounded-full border font-mono text-[11px] font-semibold tracking-wide transition-opacity',
        tone === 'true' && 'border-stack text-stack',
        tone === 'true' && active && 'bg-stack/15 shadow-[0_0_14px_-4px_var(--stack)]',
        tone === 'false' && 'border-error/70 text-error',
        tone === 'false' && active && 'bg-error/15 shadow-[0_0_14px_-4px_var(--error)]',
        tone === 'neutral' && 'border-line-strong bg-trace text-fg',
        !active && 'opacity-45',
      )}
    >
      {children}
    </div>
  )
}

export function MiniBox({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="font-mono text-[8px] leading-none text-accent">{name}</span>
      <span className="min-w-6 rounded border border-accent bg-accent/10 px-1 text-center font-mono text-[10px] font-semibold leading-4 shadow-[0_0_8px_-2px_var(--accent)]">
        {value}
      </span>
    </div>
  )
}
