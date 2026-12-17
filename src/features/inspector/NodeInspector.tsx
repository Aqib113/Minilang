import { X } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { nodeName } from '../../lib/nodes'
import { INSPECTOR_SECTIONS } from './registry'
import type { InspectorData } from './types'

interface NodeInspectorProps {
  anchor: HTMLElement
  data: InspectorData
  pinned: boolean
  onClose: () => void
  onPointerEnter: () => void
  onPointerLeave: () => void
}

const GAP = 8
const MARGIN = 8

export function NodeInspector({ anchor, data, pinned, onClose, onPointerEnter, onPointerLeave }: NodeInspectorProps) {
  const popoverRef = useRef<HTMLDivElement>(null)
  const sections = INSPECTOR_SECTIONS.filter((section) => section.isAvailable(data))

  // Positioned imperatively after every render so it follows the cell and never leaves the window.
  useLayoutEffect(() => {
    const popover = popoverRef.current
    if (!popover || !anchor.isConnected) return
    const a = anchor.getBoundingClientRect()
    const { width, height } = popover.getBoundingClientRect()
    const below = a.bottom + GAP + height <= window.innerHeight - MARGIN
    const top = below ? a.bottom + GAP : Math.max(MARGIN, a.top - GAP - height)
    const left = Math.min(Math.max(MARGIN, a.left + a.width / 2 - width / 2), window.innerWidth - width - MARGIN)
    popover.style.top = `${top}px`
    popover.style.left = `${left}px`
  })

  if (!anchor.isConnected) return null

  return createPortal(
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`Details of ${nodeName(data.info)}`}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className="ml-fade-in fixed z-[200] w-72 select-none rounded-xl border border-line-strong bg-panel p-3 shadow-2xl shadow-black/50"
      style={{ top: 0, left: 0 }}
    >
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-mono text-sm font-semibold text-accent">{nodeName(data.info)}</h3>
        {pinned && (
          <button type="button" onClick={onClose} aria-label="Close" className="rounded p-0.5 text-muted hover:bg-raised hover:text-fg">
            <X size={13} />
          </button>
        )}
      </div>
      <div className="space-y-3">
        {sections.map((section, position) => (
          <section key={section.id} className={position > 0 ? 'border-t border-line pt-2.5' : undefined}>
            {position > 0 && (
              <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-faint">{section.title}</h4>
            )}
            <section.Component data={data} />
          </section>
        ))}
      </div>
      {!pinned && <p className="mt-2 text-[10px] text-faint">Right-click to keep this open</p>}
    </div>,
    document.body,
  )
}
