import { ArrowDown, CircleAlert } from 'lucide-react'
import type { ProcessingPreview } from '../../data/staticPreview'
import { MiniBox } from './diagramParts'

type CalculationPreview = Extract<ProcessingPreview, { kind: 'calculation' }>
type ErrorPreview = Extract<ProcessingPreview, { kind: 'error' }>

export function CalculationDiagram({ calculation }: { calculation: CalculationPreview }) {
  return (
    <div className="flex min-h-[190px] flex-col items-center justify-center gap-2 px-4 py-3">
      {calculation.inputs.length > 0 && (
        <>
          <div className="flex items-center gap-2 rounded-xl border border-line-strong bg-card px-3 py-1.5">
            {calculation.inputs.map((input) => (
              <MiniBox key={input.name} name={input.name} value={input.value} />
            ))}
          </div>
          <ArrowDown size={14} className="text-stack" />
        </>
      )}
      <div className="rounded-xl border border-accent/40 bg-raised/70 px-4 py-2 font-mono text-[15px] font-semibold shadow-[0_0_26px_-6px_var(--accent)]">
        {calculation.expression}
      </div>
      <ArrowDown size={14} className="text-stack" />
      <div className="flex items-end gap-3">
        {calculation.outputs.map((output) => (
          <div key={output.name} className="flex flex-col items-center gap-1">
            <span className="font-mono text-[11px] text-accent">{output.name}</span>
            <span className="rounded-lg border-[1.5px] border-accent bg-accent/10 px-4 py-1.5 font-mono text-base font-semibold shadow-[0_0_16px_-2px_var(--accent)]">
              {output.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ErrorDiagram({ failure }: { failure: ErrorPreview }) {
  return (
    <div className="flex h-[190px] flex-col items-center justify-center gap-3 px-4">
      <div className="rounded-xl border border-error bg-error/10 px-5 py-2.5 font-mono text-lg font-semibold text-error shadow-[0_0_22px_-4px_var(--error)]">
        {failure.expression}
      </div>
      <p className="text-xs text-error">{failure.reason}</p>
      <CircleAlert size={18} className="text-error" />
    </div>
  )
}
