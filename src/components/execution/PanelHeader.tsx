import { X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { usePlayback } from '../../state/usePlayback'
import { useWorkspace } from '../../state/useWorkspace'
import { SpeedControl } from '../layout/SpeedControl'

export function PanelHeader() {
  const { toggleExecution } = useWorkspace()
  const { trace, snapshot, index, faultRevealed } = usePlayback()

  const stepText = !trace
    ? 'This file has no dry run yet.'
    : snapshot
      ? `Step ${index + 1}: ${snapshot.title}`
      : 'Press Run or Next to begin the dry run'

  return (
    <header className="shrink-0 border-b border-line">
      <div className="flex h-10 items-center justify-between gap-1.5 px-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-accent" />
          <h1 className="whitespace-nowrap text-[13px] font-medium">Execution State</h1>
        </div>

        <span className="whitespace-nowrap rounded-md border border-accent/60 bg-accent/10 px-2.5 py-1 font-mono text-xs font-medium text-accent">
          {snapshot ? `Snapshot ${index + 1}` : 'Ready'}
        </span>

        <div className="flex items-center gap-1.5">
          <SpeedControl />
          <button
            type="button"
            onClick={toggleExecution}
            aria-label="Close execution panel"
            title="Close execution panel (View → Toggle Execution Panel)"
            className="rounded p-1 text-muted hover:bg-raised hover:text-fg"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="border-t border-line bg-card/60 px-5 py-2.5">
        <p className={cn('text-[13px] font-medium', faultRevealed ? 'text-error' : 'text-accent')}>{stepText}</p>
      </div>
    </header>
  )
}
