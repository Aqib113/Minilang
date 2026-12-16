import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'
import { PANEL_MIN_WIDTH } from '../../state/useResizablePanel'

interface PanelResizerProps extends ComponentProps<'div'> {
  width: number
  dragging: boolean
}

/** Vertical drag bar on the left edge of the execution panel (like VS Code's panel sash). */
export function PanelResizer({ width, dragging, className, ...handlers }: PanelResizerProps) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize execution panel"
      aria-valuenow={width}
      aria-valuemin={PANEL_MIN_WIDTH}
      tabIndex={0}
      title="Drag to resize · double-click to reset"
      className={cn('group relative z-20 w-0 shrink-0 cursor-col-resize touch-none outline-none', className)}
      {...handlers}
    >
      <span
        className={cn(
          'absolute -left-[3px] top-0 h-full w-[5px] transition-colors group-hover:bg-accent/70 group-focus-visible:bg-accent',
          dragging ? 'bg-accent' : 'bg-transparent',
        )}
      />
    </div>
  )
}
