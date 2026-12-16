import { Zap } from 'lucide-react'
import type { ProcessingPreview } from '../../data/staticPreview'
import { cn } from '../../lib/cn'
import { ConditionDiagram } from './ConditionDiagram'
import { LoopDiagram } from './LoopDiagram'
import { CalculationDiagram, ErrorDiagram } from './ProcessingDiagrams'

const FIXED_TITLES = {
  loop: 'Loop',
  condition: 'Condition Decision',
  error: 'Something went wrong',
} as const

const titleOf = (processing: ProcessingPreview) =>
  processing.kind === 'calculation' ? processing.title : FIXED_TITLES[processing.kind]

export function ProcessingUnit({ processing }: { processing: ProcessingPreview }) {
  const isError = processing.kind === 'error'

  return (
    <section
      className={cn(
        'flex shrink-0 flex-col rounded-2xl border p-3',
        isError ? 'border-error/50 bg-card' : 'border-accent/40 bg-card',
      )}
    >
      <h2 className="flex shrink-0 items-center gap-2 px-1 text-xs font-medium text-muted">
        <Zap size={13} className="text-accent" />
        Processing Unit
      </h2>

      <div className="mt-2.5 overflow-hidden rounded-xl border border-line-strong bg-exec/50">
        <div className="flex h-11 items-center gap-3 border-b border-line-strong px-5">
          <span className={cn('h-2 w-2 rounded-full', isError ? 'bg-error' : 'bg-accent')} />
          <h3 className="text-[15px] font-semibold">{titleOf(processing)}</h3>
        </div>
        {processing.kind === 'loop' && <LoopDiagram loop={processing} />}
        {processing.kind === 'condition' && (
          <ConditionDiagram keyword={processing.keyword} evaluated={processing.evaluated} result={processing.result} />
        )}
        {processing.kind === 'calculation' && <CalculationDiagram calculation={processing} />}
        {processing.kind === 'error' && <ErrorDiagram failure={processing} />}
      </div>
    </section>
  )
}
