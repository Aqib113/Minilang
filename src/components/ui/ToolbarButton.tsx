import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface ToolbarButtonProps {
  icon: ReactNode
  label: string
  onClick?: () => void
  disabled?: boolean
  variant?: 'primary' | 'ghost'
}

export function ToolbarButton({ icon, label, onClick, disabled, variant = 'ghost' }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      className={cn(
        'flex h-7 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-40',
        variant === 'primary'
          ? 'border-accent/50 bg-accent/15 text-accent hover:bg-accent/25'
          : 'border-line bg-surface text-fg hover:border-line-strong hover:bg-raised',
      )}
    >
      {icon}
      {label}
    </button>
  )
}
