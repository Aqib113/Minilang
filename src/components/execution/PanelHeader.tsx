import { ArrowLeft, ArrowRight, RotateCcw, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { useWorkspace } from '../../state/useWorkspace'

interface PanelHeaderProps {
  snapshot: number
  stepTitle: string
  isError: boolean
  canBack?: boolean
  canNext?: boolean
  onBack?: () => void
  onNext?: () => void
  onReset?: () => void
}

export function PanelHeader({ snapshot, stepTitle, isError, canBack, canNext, onBack, onNext, onReset }: PanelHeaderProps) {
  const { toggleExecution } = useWorkspace()
  const stepButton = 'flex items-center gap-1 rounded-md px-1.5 py-1 text-muted enabled:hover:text-fg disabled:opacity-40'

  return (
    <header className="shrink-0 border-b border-line">
      <div className="flex h-10 items-center justify-between gap-1.5 px-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-accent" />
          <h1 className="whitespace-nowrap text-[13px] font-medium">Execution State</h1>
        </div>

        <span className="whitespace-nowrap rounded-md border border-accent/60 bg-accent/10 px-2.5 py-1 font-mono text-xs font-medium text-accent">
          Snapshot {snapshot}
        </span>

        <div className="flex items-center gap-0.5">
          <div className="flex items-center rounded-lg border border-line-strong bg-card p-0.5 text-xs">
            <button type="button" onClick={onBack} disabled={!canBack} className={stepButton}>
              <ArrowLeft size={12} /> Back
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!canNext}
              className="flex items-center gap-1 rounded-md bg-raised px-1.5 py-1 font-medium text-accent disabled:opacity-40"
            >
              Next <ArrowRight size={12} />
            </button>
            <button type="button" onClick={onReset} disabled={!canBack} className={stepButton}>
              <RotateCcw size={11} /> Reset
            </button>
          </div>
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
        <p className={cn('text-[13px] font-medium', isError ? 'text-error' : 'text-accent')}>{stepTitle}</p>
      </div>
    </header>
  )
}
