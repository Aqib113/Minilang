import { FlightLayer } from './FlightLayer'
import { InputOverlay } from './InputOverlay'
import { MemorySegments } from './MemorySegments'
import { PanelHeader } from './PanelHeader'
import { ProcessingUnit } from './ProcessingUnit'
import { TraceBar } from './TraceBar'

export function ExecutionPanel() {
  return (
    <section className="relative flex h-full min-h-0 flex-col border-l border-line bg-exec">
      <PanelHeader />
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3">
        <MemorySegments />
        <ProcessingUnit />
      </div>
      <TraceBar />
      <InputOverlay />
      <FlightLayer />
    </section>
  )
}
