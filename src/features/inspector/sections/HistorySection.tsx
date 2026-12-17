import { ArrowRight, Clock } from 'lucide-react'
import { cn } from '../../../lib/cn'
import type { InspectorData } from '../types'

export function HistorySection({ data }: { data: InspectorData }) {
  const { entries, currentStep, jumpTo } = data
  const newestFirst = [...entries].reverse()
  const changes = entries.length - 1

  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 text-[11px] text-muted">
        <Clock size={12} />
        {changes <= 0 ? 'Never changed since it was created' : `Changed ${changes} ${changes === 1 ? 'time' : 'times'}`}
      </p>

      {entries.length > 1 && (
        <p className="mb-2 flex flex-wrap items-center gap-1 font-mono text-[11px] text-muted">
          {entries.map((entry, position) => (
            <span key={entry.step} className="flex items-center gap-1">
              {position > 0 && <ArrowRight size={9} className="text-faint" />}
              <span className={position === entries.length - 1 ? 'font-semibold text-accent' : undefined}>{entry.display}</span>
            </span>
          ))}
        </p>
      )}

      <ul className="max-h-44 space-y-0.5 overflow-y-auto pr-1">
        {newestFirst.map((entry, position) => {
          const isNow = position === 0
          return (
            <li key={entry.step}>
              <button
                type="button"
                onClick={() => jumpTo(entry.step)}
                title={`Jump to step ${entry.step + 1}`}
                className={cn(
                  'flex w-full items-center gap-2 rounded-md px-2 py-1 text-left transition-colors hover:bg-raised',
                  isNow && 'bg-accent/10',
                )}
              >
                <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', isNow ? 'bg-accent' : 'bg-line-strong')} />
                <span className={cn('min-w-0 flex-1 truncate font-mono text-xs', isNow ? 'font-semibold text-fg' : 'text-muted')}>
                  {entry.display}
                </span>
                <span className="shrink-0 text-[10px] text-faint">
                  {isNow && entry.step <= currentStep ? 'now · ' : ''}Step {entry.step + 1} · line {entry.line}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
