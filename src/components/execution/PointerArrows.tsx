import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useDuration } from '../../state/usePlayback'
import type { NodeId } from '../../types/trace'

export interface PointerLink {
  key: string
  from: NodeId
  to: NodeId
  /** The target block has already been freed. */
  dangling: boolean
}

interface Arrow {
  key: string
  x1: number
  y1: number
  x2: number
  y2: number
  dangling: boolean
}

const TRACK_MS = 1800

/**
 * SVG overlay drawing an arrow from each pointer box to the heap box it refers to.
 * Positions are measured from the live DOM, and re-measured for a short while after every change
 * so the arrow keeps up with boxes that are still sliding into place.
 */
export function PointerArrows({ links, trigger }: { links: PointerLink[]; trigger: string }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const lastSignature = useRef('')
  const [arrows, setArrows] = useState<Arrow[]>([])
  const dur = useDuration()

  useEffect(() => {
    const host = svgRef.current?.parentElement
    if (!host) return

    const measure = () => {
      const origin = host.getBoundingClientRect()
      const next: Arrow[] = []
      for (const link of links) {
        const from = host.querySelector(`[data-node="${link.from}"]`)
        const to = host.querySelector(`[data-node="${link.to}"]`)
        if (!from || !to) continue
        const a = from.getBoundingClientRect()
        const b = to.getBoundingClientRect()
        next.push({
          key: link.key,
          x1: Math.round(a.right - origin.left),
          y1: Math.round(a.top + a.height / 2 - origin.top),
          x2: Math.round(b.left - origin.left),
          y2: Math.round(b.top + b.height / 2 - origin.top),
          dangling: link.dangling,
        })
      }
      const signature = JSON.stringify(next)
      if (signature !== lastSignature.current) {
        lastSignature.current = signature
        setArrows(next)
      }
    }

    let frame = 0
    const until = performance.now() + TRACK_MS
    const tick = () => {
      measure()
      if (performance.now() < until) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    const observer = new ResizeObserver(measure)
    observer.observe(host)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [links, trigger])

  return (
    <svg ref={svgRef} className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible" aria-hidden>
      <AnimatePresence>
      {arrows.map((arrow) => {
        const color = arrow.dangling ? 'var(--warn)' : 'var(--heap)'
        // Run level out of the stack first so the line never cuts across neighbouring boxes.
        const turn = Math.max(arrow.x1 + 10, arrow.x2 - 34)
        const d = `M${arrow.x1} ${arrow.y1} H ${turn} C ${turn + 18} ${arrow.y1}, ${arrow.x2 - 18} ${arrow.y2}, ${arrow.x2 - 6} ${arrow.y2}`
        return (
          <motion.g
            key={`${arrow.key}-${arrow.dangling}`}
            stroke={color}
            fill={color}
            exit={{ opacity: 0, transition: { duration: dur(0.4) } }}
          >
            <motion.path
              d={d}
              fill="none"
              strokeWidth="2"
              strokeDasharray={arrow.dangling ? '5 4' : undefined}
              initial={arrow.dangling ? { opacity: 0 } : { pathLength: 0 }}
              animate={arrow.dangling ? { opacity: 1 } : { pathLength: 1 }}
              transition={{ duration: dur(0.6), ease: 'easeOut' }}
            />
            <motion.polygon
              points={`${arrow.x2},${arrow.y2} ${arrow.x2 - 9},${arrow.y2 - 5} ${arrow.x2 - 9},${arrow.y2 + 5}`}
              stroke="none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: dur(0.2), delay: dur(0.45) }}
            />
          </motion.g>
        )
      })}
      </AnimatePresence>
    </svg>
  )
}
