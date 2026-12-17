import { AnimatePresence, motion } from 'framer-motion'
import { useMemo } from 'react'
import { buildMemoryView, EMPTY_SNAPSHOT } from '../../lib/memoryView'
import { cn } from '../../lib/cn'
import { useSettings } from '../../state/useSettings'
import { useDuration, usePlayback } from '../../state/usePlayback'
import { HeapCell, VariableBox } from './MemoryCells'
import { PointerArrows, type PointerLink } from './PointerArrows'

export function MemorySegments() {
  const { snapshot, previous, phase, history, index, token } = usePlayback()
  const { settings } = useSettings()
  const dur = useDuration()
  const showAddresses = settings.showVirtualAddresses

  const view = useMemo(() => buildMemoryView(snapshot ?? EMPTY_SNAPSHOT, previous, phase), [snapshot, previous, phase])

  // A cell still waiting for its new value must not count that value yet.
  const changesOf = (id: string) => {
    const upTo = view.targets.has(id) && !view.landed ? index - 1 : index
    return Math.max(0, (history.get(id) ?? []).filter((entry) => entry.step <= upTo).length - 1)
  }
  const cellState = (id: string) => ({
    reading: view.reading.has(id),
    changed: view.changed.has(id),
    faulty: view.faulty.has(id),
    changes: changesOf(id),
  })

  const links = useMemo<PointerLink[]>(
    () =>
      view.frames.flatMap((frame) =>
        frame.variables.flatMap((variable) => {
          const target = view.heap.find((block) => block.id === variable.pointsTo)
          if (!variable.initialized || !target) return []
          return [{ key: `${variable.id}->${target.id}`, from: variable.id, to: `heap:${target.id}`, dangling: target.status === 'freed' }]
        }),
      ),
    [view],
  )

  // The newest call frame is drawn on top, like a stack growing upwards.
  const frames = [...view.frames].reverse()

  return (
    <section className="shrink-0 rounded-2xl border border-line bg-card p-3.5">
      <div className="flex justify-between font-mono text-[11px] font-semibold tracking-widest">
        <h2 className="text-accent">STACK SEGMENT</h2>
        <h2 className="text-heap">HEAP SEGMENT</h2>
      </div>

      <div className="relative mt-2.5 grid min-h-24 grid-cols-[1.6fr_1fr] gap-3">
        <div className="flex flex-col gap-2 rounded-xl border-2 border-accent/70 bg-accent/10 p-2.5 shadow-[0_0_22px_-8px_var(--accent)]">
          {frames.length === 0 && (
            <p className="m-auto text-center text-[11px] text-accent/60">
              {index < 0 ? 'The stack is empty. Press Next or Run to start.' : 'The stack is empty. The program has finished.'}
            </p>
          )}
          <AnimatePresence initial={false} mode="popLayout">
            {frames.map((frame, position) => (
              <motion.div
                key={frame.id}
                layout
                initial={{ opacity: 0, y: -26, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.55, transition: { duration: dur(0.45), ease: 'easeIn' } }}
                style={{ transformOrigin: 'bottom center' }}
                transition={{ duration: dur(0.35), ease: 'easeOut' }}
                className={cn('rounded-md border bg-exec/60 px-2 pb-2.5 pt-1.5', position === 0 ? 'border-accent/50' : 'border-accent/20')}
              >
                <div className="font-mono text-[9px] text-accent/60">{frame.function}()</div>
                <div className="mt-1 flex min-h-12 flex-wrap justify-center gap-3">
                  {frame.variables.length === 0 && <span className="self-center text-[10px] text-faint">no variables yet</span>}
                  <AnimatePresence initial={false}>
                    {frame.variables.map((variable) => (
                      <VariableBox
                        key={variable.id}
                        variable={variable}
                        heap={view.heap}
                        showAddresses={showAddresses}
                        {...cellState(variable.id)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap content-start justify-center gap-3 rounded-xl border border-heap/70 bg-heap/10 p-3">
          {view.heap.length === 0 && (
            <p className="self-center text-center text-[11px] leading-relaxed text-heap/60">No heap boxes. new / alloc creates them here.</p>
          )}
          <AnimatePresence initial={false}>
            {view.heap.map((block) => (
              <HeapCell key={block.id} block={block} showAddress={showAddresses} {...cellState(`heap:${block.id}`)} />
            ))}
          </AnimatePresence>
        </div>

        <PointerArrows links={links} trigger={`${token}-${phase}`} />
      </div>
    </section>
  )
}
