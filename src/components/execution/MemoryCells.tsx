import type { HeapPreview, VariablePreview } from '../../data/staticPreview'
import { cn } from '../../lib/cn'

// Opaque tints so pointer arrows drawn underneath never show through the boxes.
const BOX_STYLES = {
  uninitialized: 'border-dashed border-line-strong bg-card text-faint',
  assigned: 'border-accent bg-[color-mix(in_srgb,var(--accent)_12%,var(--exec-card))] shadow-[0_0_12px_-3px_var(--accent)]',
  updated:
    'ml-glow-pulse border-accent bg-[color-mix(in_srgb,var(--accent)_20%,var(--exec-card))] shadow-[0_0_18px_-1px_var(--accent)]',
  error: 'border-error bg-[color-mix(in_srgb,var(--error)_14%,var(--exec-card))] text-error shadow-[0_0_16px_-1px_var(--error)]',
} as const

interface VariableBoxProps {
  variable: VariablePreview
  target?: HeapPreview
  showAddresses: boolean
}

export function VariableBox({ variable, target, showAddresses }: VariableBoxProps) {
  const isPointer = variable.pointsTo !== undefined
  const display = isPointer
    ? `→ ${showAddresses && target ? target.address : (target?.label ?? 'null')}`
    : (variable.value ?? '?')
  const isError = variable.status === 'error'

  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className={cn('font-mono text-[11px]', isError ? 'text-error' : 'text-accent')}>{variable.name}</span>
      <div
        data-ptr={isPointer ? variable.name : undefined}
        className={cn(
          'relative z-10 flex h-12 min-w-14 flex-col items-center justify-center rounded-lg border-[1.5px] px-2.5',
          BOX_STYLES[variable.status],
        )}
      >
        <span className="font-mono text-[15px] font-semibold leading-tight">{display}</span>
        <span className={cn('text-[8px] leading-none', isError ? 'text-error/80' : 'text-stack')}>{variable.type}</span>
      </div>
    </div>
  )
}

export function HeapCell({ block, showAddress }: { block: HeapPreview; showAddress: boolean }) {
  const freed = block.status === 'freed'

  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className={cn('font-mono text-[11px]', freed ? 'text-warn' : 'text-heap')}>
        {block.label}
        {freed && ' (freed)'}
      </span>
      <div
        data-heap={block.id}
        className={cn(
          'relative z-10 flex h-12 min-w-14 flex-col items-center justify-center rounded-lg border-[1.5px] px-2.5',
          freed
            ? 'border-dashed border-warn/70 bg-card text-faint'
            : 'border-heap bg-[color-mix(in_srgb,var(--heap)_14%,var(--exec-card))] shadow-[0_0_12px_-3px_var(--heap)]',
          (block.status === 'updated' || block.status === 'new') && 'ml-glow-pulse',
        )}
      >
        <span className={cn('font-mono text-[15px] font-semibold leading-tight', freed && 'line-through')}>
          [ {block.value ?? '?'} ]
        </span>
        <span className={cn('text-[8px] leading-none', freed ? 'text-warn/80' : 'text-heap/80')}>{block.type}</span>
      </div>
      {showAddress && <span className="font-mono text-[9px] text-heap/70">{block.address}</span>}
    </div>
  )
}
