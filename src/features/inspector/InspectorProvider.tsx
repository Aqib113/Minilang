import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { findNode } from '../../lib/nodes'
import { useSettings } from '../../state/useSettings'
import { usePlayback } from '../../state/usePlayback'
import type { NodeId } from '../../types/trace'
import { InspectorContext, type InspectorValue } from './inspectorContext'
import { NodeInspector } from './NodeInspector'
import type { InspectorData, InspectorTriggerProps } from './types'

const HOVER_DELAY_MS = 350
const LEAVE_GRACE_MS = 180

interface Open {
  id: NodeId
  anchor: HTMLElement
  pinned: boolean
}

export function InspectorProvider({ children }: { children: ReactNode }) {
  const { snapshot, history, index, jumpTo } = usePlayback()
  const { settings } = useSettings()
  const [open, setOpen] = useState<Open | null>(null)
  const timer = useRef<number>(0)

  const clearTimer = () => window.clearTimeout(timer.current)
  const close = useCallback(() => setOpen(null), [])

  const openAfter = useCallback((id: NodeId, anchor: HTMLElement, pinned: boolean, delay: number) => {
    window.clearTimeout(timer.current)
    const show = () => setOpen({ id, anchor, pinned })
    if (delay === 0) show()
    else timer.current = window.setTimeout(show, delay)
  }, [])

  const scheduleClose = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen((current) => (current?.pinned ? current : null)), LEAVE_GRACE_MS)
  }, [])

  const bind = useCallback(
    (id: NodeId): InspectorTriggerProps => ({
      tabIndex: 0,
      onPointerEnter: (event) => openAfter(id, event.currentTarget, false, HOVER_DELAY_MS),
      onPointerLeave: scheduleClose,
      onContextMenu: (event) => {
        event.preventDefault()
        openAfter(id, event.currentTarget, true, 0)
      },
      onKeyDown: (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          openAfter(id, event.currentTarget, true, 0)
        }
      },
    }),
    [openAfter, scheduleClose],
  )

  // A pinned inspector closes on Escape or on any click outside it.
  useEffect(() => {
    if (!open?.pinned) return
    const onDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest('[role="dialog"]') && !open.anchor.contains(target)) setOpen(null)
    }
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(null)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const value = useMemo<InspectorValue>(() => ({ bind, close }), [bind, close])

  const info = open ? findNode(snapshot, open.id) : undefined
  const data: InspectorData | undefined =
    open && info && snapshot
      ? {
          info,
          snapshot,
          entries: (history.get(open.id) ?? []).filter((entry) => entry.step <= index),
          currentStep: index,
          showAddresses: settings.showVirtualAddresses,
          jumpTo,
        }
      : undefined

  return (
    <InspectorContext.Provider value={value}>
      {children}
      {open && data && (
        <NodeInspector
          anchor={open.anchor}
          data={data}
          pinned={open.pinned}
          onClose={close}
          onPointerEnter={clearTimer}
          onPointerLeave={scheduleClose}
        />
      )}
    </InspectorContext.Provider>
  )
}
