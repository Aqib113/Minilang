import type { StaticPreview } from '../../data/staticPreview'
import { MemorySegments } from './MemorySegments'
import { PanelHeader } from './PanelHeader'
import { ProcessingUnit } from './ProcessingUnit'
import { TraceBar } from './TraceBar'

interface ExecutionPanelProps {
  preview?: StaticPreview
  onBack: () => void
  onNext: () => void
  onReset: () => void
}

export function ExecutionPanel({ preview, onBack, onNext, onReset }: ExecutionPanelProps) {
  if (!preview) {
    return (
      <section className="flex h-full flex-col border-l border-line bg-exec">
        <PanelHeader snapshot={0} stepTitle="Open scores_demo.mini to see its memory here." isError={false} />
      </section>
    )
  }

  return (
    <section className="flex h-full min-h-0 flex-col border-l border-line bg-exec">
      <PanelHeader
        snapshot={preview.snapshot}
        stepTitle={preview.stepTitle}
        isError={Boolean(preview.error)}
        canBack={preview.snapshot > 1}
        canNext={preview.snapshot < preview.totalSteps}
        onBack={onBack}
        onNext={onNext}
        onReset={onReset}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3">
        <MemorySegments preview={preview} />
        <ProcessingUnit processing={preview.processing} />
      </div>
      <TraceBar preview={preview} />
    </section>
  )
}
