import { useMemo } from 'react'
import type { StaticPreview } from '../../data/staticPreview'
import { cn } from '../../lib/cn'
import { useSettings } from '../../state/useSettings'
import { HeapCell, VariableBox } from './MemoryCells'
import { PointerArrows, type PointerLink } from './PointerArrows'

export function MemorySegments({ preview }: { preview: StaticPreview }) {
  const { settings } = useSettings()
  const showAddresses = settings.showVirtualAddresses

  const links = useMemo<PointerLink[]>(
    () =>
      preview.frames.flatMap((frame) =>
        frame.variables.flatMap((variable) => {
          const target = preview.heap.find((block) => block.id === variable.pointsTo)
          return target ? [{ from: variable.name, to: target.id, dangling: target.status === 'freed' }] : []
        }),
      ),
    [preview],
  )

  // The newest call frame is drawn on top, like a stack growing upwards.
  const frames = [...preview.frames].reverse()

  return (
    <section className="shrink-0 rounded-2xl border border-line bg-card p-3.5">
      <div className="flex justify-between font-mono text-[11px] font-semibold tracking-widest">
        <h2 className="text-accent">STACK SEGMENT</h2>
        <h2 className="text-heap">HEAP SEGMENT</h2>
      </div>

      <div className="relative mt-2.5 grid min-h-24 grid-cols-[1.6fr_1fr] gap-3">
        <div className="flex flex-col gap-2 rounded-xl border-2 border-accent/70 bg-accent/10 p-2.5 shadow-[0_0_22px_-8px_var(--accent)]">
          {frames.length === 0 && (
            <p className="m-auto text-center text-[11px] text-accent/60">Stack is empty. The program has finished.</p>
          )}
          {frames.map((frame, index) => (
            <div
              key={frame.name}
              className={cn(
                'rounded-md border bg-exec/60 px-2 pb-2.5 pt-1.5',
                index === 0 ? 'border-accent/50' : 'border-accent/20',
              )}
            >
              <div className="font-mono text-[9px] text-accent/60">{frame.name}</div>
              <div className="mt-1 flex min-h-12 flex-wrap justify-center gap-3">
                {frame.variables.length === 0 && <span className="self-center text-[10px] text-faint">no variables yet</span>}
                {frame.variables.map((variable) => (
                  <VariableBox
                    key={variable.name}
                    variable={variable}
                    target={preview.heap.find((block) => block.id === variable.pointsTo)}
                    showAddresses={showAddresses}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap content-start justify-center gap-3 rounded-xl border border-heap/70 bg-heap/10 p-3">
          {preview.heap.length === 0 ? (
            <p className="self-center text-center text-[11px] leading-relaxed text-heap/60">
              No heap boxes. new / alloc creates them here.
            </p>
          ) : (
            preview.heap.map((block) => <HeapCell key={block.id} block={block} showAddress={showAddresses} />)
          )}
        </div>

        <PointerArrows links={links} />
      </div>
    </section>
  )
}
