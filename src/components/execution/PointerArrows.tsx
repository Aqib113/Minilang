import { useEffect, useRef, useState } from 'react'

export interface PointerLink {
  /** Pointer variable name (matches data-ptr). */
  from: string
  /** Heap block id (matches data-heap). */
  to: string
  /** True when the target block was already freed. */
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

/** SVG overlay drawing a curved arrow from each pointer box to its heap box. Must sit inside a positioned host. */
export function PointerArrows({ links }: { links: PointerLink[] }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [arrows, setArrows] = useState<Arrow[]>([])

  useEffect(() => {
    const host = svgRef.current?.parentElement
    if (!host) return

    const measure = () => {
      const origin = host.getBoundingClientRect()
      const next: Arrow[] = []
      for (const link of links) {
        const from = host.querySelector(`[data-ptr="${link.from}"]`)
        const to = host.querySelector(`[data-heap="${link.to}"]`)
        if (!from || !to) continue
        const a = from.getBoundingClientRect()
        const b = to.getBoundingClientRect()
        next.push({
          key: `${link.from}-${link.to}`,
          x1: a.right - origin.left,
          y1: a.top + a.height / 2 - origin.top,
          x2: b.left - origin.left,
          y2: b.top + b.height / 2 - origin.top,
          dangling: link.dangling,
        })
      }
      setArrows(next)
    }

    // ResizeObserver also fires once on observe, which gives the initial measurement.
    const observer = new ResizeObserver(measure)
    observer.observe(host)
    return () => observer.disconnect()
  }, [links])

  return (
    <svg ref={svgRef} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {arrows.map((arrow) => {
        const color = arrow.dangling ? 'var(--warn)' : 'var(--heap)'
        // Run level to the gap before the heap so the line never cuts across neighbouring boxes.
        const turn = Math.max(arrow.x1 + 10, arrow.x2 - 34)
        return (
          <g key={arrow.key} className="ml-fade-in" stroke={color} fill={color}>
            <path
              d={`M${arrow.x1} ${arrow.y1} H ${turn} C ${turn + 18} ${arrow.y1}, ${arrow.x2 - 18} ${arrow.y2}, ${arrow.x2 - 6} ${arrow.y2}`}
              fill="none"
              strokeWidth="2"
              strokeDasharray={arrow.dangling ? '5 4' : undefined}
            />
            <polygon points={`${arrow.x2},${arrow.y2} ${arrow.x2 - 9},${arrow.y2 - 5} ${arrow.x2 - 9},${arrow.y2 + 5}`} stroke="none" />
          </g>
        )
      })}
    </svg>
  )
}
