import { useCallback, useEffect, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react'

const STORAGE_KEY = 'minilang.executionPanelWidth'
export const PANEL_MIN_WIDTH = 440
export const PANEL_DEFAULT_WIDTH = 520
const EDITOR_MIN_WIDTH = 320
const KEY_STEP = 24

function readStoredWidth() {
  const stored = Number(localStorage.getItem(STORAGE_KEY))
  return Number.isFinite(stored) && stored >= PANEL_MIN_WIDTH ? stored : PANEL_DEFAULT_WIDTH
}

/** Width of a right-hand panel the user can drag, clamped so the editor always keeps a usable width. */
export function useResizablePanel(containerRef: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(readStoredWidth)
  const [dragging, setDragging] = useState(false)

  const clamp = useCallback(
    (value: number) => {
      const available = containerRef.current?.clientWidth ?? Infinity
      const max = Math.max(PANEL_MIN_WIDTH, available - EDITOR_MIN_WIDTH)
      return Math.round(Math.min(max, Math.max(PANEL_MIN_WIDTH, value)))
    },
    [containerRef],
  )

  const commit = useCallback(
    (value: number) => {
      const next = clamp(value)
      setWidth(next)
      localStorage.setItem(STORAGE_KEY, String(next))
    },
    [clamp],
  )

  // Keep the panel inside its limits when the window itself is resized.
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver(() => setWidth((current) => clamp(current)))
    observer.observe(container)
    return () => observer.disconnect()
  }, [containerRef, clamp])

  const handleProps = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragging(true)
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (!dragging) return
      const right = containerRef.current?.getBoundingClientRect().right ?? 0
      setWidth(clamp(right - event.clientX))
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => {
      event.currentTarget.releasePointerCapture(event.pointerId)
      setDragging(false)
      localStorage.setItem(STORAGE_KEY, String(width))
    },
    onDoubleClick: () => commit(PANEL_DEFAULT_WIDTH),
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === 'ArrowLeft') commit(width + KEY_STEP)
      else if (event.key === 'ArrowRight') commit(width - KEY_STEP)
      else return
      event.preventDefault()
    },
  }

  return { width, dragging, handleProps }
}
