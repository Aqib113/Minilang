import { animate } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import { spawnAngle } from '../../lib/choreography'
import { cn } from '../../lib/cn'
import { formatScalar } from '../../lib/format'
import type { Phase, StepPlan } from '../../lib/stepPlan'
import { usePlayback } from '../../state/usePlayback'
import type { TraceSnapshot } from '../../types/trace'

type Source = { kind: 'element'; selector: string } | { kind: 'edge'; angle: number }

interface FlightSpec {
  key: string
  from: Source
  to: string
  text: string
  tone: 'accent' | 'heap'
  /** Share of the phase to wait before taking off, and the share it then takes. */
  delay: number
  span: number
  /** Lift off and arc over (copies between cells) instead of flying straight in. */
  arc: boolean
}

const node = (id: string) => `[data-node="${id}"]`
const toneOf = (id: string): FlightSpec['tone'] => (id.startsWith('heap:') ? 'heap' : 'accent')

/** Which values are in flight during this phase of this step. */
function planFlights(snapshot: TraceSnapshot, plan: StepPlan, phase: Phase): FlightSpec[] {
  const { action } = snapshot

  if (plan.route === 'cpu' && action.type === 'eval') {
    if (phase === 'read') {
      return action.operands.flatMap((operand, i) =>
        operand.from
          ? [
              {
                key: `in-${i}`,
                from: { kind: 'element' as const, selector: node(operand.from) },
                to: `[data-slot="in:${i}"]`,
                text: operand.display ?? formatScalar(operand.value),
                tone: toneOf(operand.from),
                delay: 0,
                span: 1,
                arc: true,
              },
            ]
          : [],
      )
    }
    if (phase === 'write') {
      return action.results.flatMap((result, j) =>
        result.to
          ? [
              {
                key: `out-${j}`,
                from: { kind: 'element' as const, selector: `[data-slot="out:${j}"]` },
                to: node(result.to),
                text: result.display ?? formatScalar(result.value),
                tone: toneOf(result.to),
                delay: 0,
                span: 1,
                arc: true,
              },
            ]
          : [],
      )
    }
    return []
  }

  if (phase === 'read' && plan.route === 'decide') {
    return action.type === 'decide'
      ? action.operands.flatMap((operand, i) =>
          operand.from
            ? [
                {
                  key: `in-${i}`,
                  from: { kind: 'element' as const, selector: node(operand.from) },
                  to: `[data-slot="in:${i}"]`,
                  text: operand.display ?? formatScalar(operand.value),
                  tone: toneOf(operand.from),
                  delay: 0,
                  span: 1,
                  arc: true,
                },
              ]
            : [],
        )
      : []
  }

  if (phase !== 'write') return []

  if (plan.route === 'spawn' && action.type === 'eval') {
    const chained = action.results.some((result) => result.from)
    return action.results.flatMap((result, j) =>
      result.to
        ? [
            {
              key: `spawn-${j}`,
              from: result.from
                ? { kind: 'element' as const, selector: node(result.from) }
                : { kind: 'edge' as const, angle: spawnAngle(snapshot.index, j) },
              to: node(result.to),
              text: result.display ?? formatScalar(result.value),
              tone: toneOf(result.to),
              delay: result.from ? 0.5 : 0,
              span: result.from ? 0.5 : chained ? 0.55 : 1,
              arc: Boolean(result.from),
            },
          ]
        : [],
    )
  }

  if (plan.route === 'copy' && action.type === 'eval') {
    const pairs = action.results.flatMap((result, j) => {
      const source = result.from ?? action.operands[j]?.from
      return source && result.to ? [{ source, result, operand: action.operands[j] }] : []
    })
    return pairs.map(({ source, result, operand }, j) => ({
      key: `copy-${j}`,
      from: { kind: 'element' as const, selector: node(source) },
      to: node(result.to!),
      text: operand?.display ?? formatScalar(operand?.value ?? result.value),
      tone: toneOf(result.to!),
      delay: 0,
      span: 1,
      arc: true,
    }))
  }

  if (plan.route === 'input' && action.type === 'input') {
    return [
      {
        key: 'input',
        from: { kind: 'element', selector: '[data-slot="input"]' },
        to: node(action.to),
        text: formatScalar(action.value).replaceAll('"', ''),
        tone: toneOf(action.to),
        delay: 0,
        span: 1,
        arc: false,
      },
    ]
  }
  return []
}

const EDGE_DISTANCE = 190

/** One value chip taking off and landing, measured from the live DOM when it mounts. */
function Flight({ flight, seconds }: { flight: FlightSpec; seconds: number }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const target = document.querySelector(flight.to)
    if (!el || !target) return
    const b = target.getBoundingClientRect()
    const endX = b.left + b.width / 2
    const endY = b.top + b.height / 2

    let startX: number
    let startY: number
    if (flight.from.kind === 'element') {
      const source = document.querySelector(flight.from.selector)
      if (!source) return
      const a = source.getBoundingClientRect()
      startX = a.left + a.width / 2
      startY = a.top + a.height / 2
    } else {
      startX = Math.min(window.innerWidth - 30, Math.max(30, endX + Math.cos(flight.from.angle) * EDGE_DISTANCE))
      startY = Math.min(window.innerHeight - 30, Math.max(30, endY + Math.sin(flight.from.angle) * EDGE_DISTANCE))
    }

    const dx = endX - startX
    const dy = endY - startY
    el.style.left = `${startX}px`
    el.style.top = `${startY}px`

    const motion = flight.arc
      ? { x: [0, dx / 2, dx], y: [0, dy / 2 - 34, dy], scale: [0.8, 1.25, 1], opacity: [0, 1, 1] }
      : { x: [0, dx], y: [0, dy], scale: [0.6, 1.15, 1], opacity: [0, 1, 1] }
    const controls = animate(el, motion, {
      duration: seconds * flight.span,
      delay: seconds * flight.delay,
      ease: 'easeInOut',
    })
    return () => controls.stop()
  }, [flight, seconds])

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        'pointer-events-none fixed z-[300] rounded-md border-[1.5px] px-2 py-0.5 font-mono text-[13px] font-semibold opacity-0 [translate:-50%_-50%]',
        flight.tone === 'heap'
          ? 'border-heap bg-[color-mix(in_srgb,var(--heap)_30%,var(--exec-card))] text-fg shadow-[0_0_16px_0_var(--heap)]'
          : 'border-accent bg-[color-mix(in_srgb,var(--accent)_30%,var(--exec-card))] text-fg shadow-[0_0_16px_0_var(--accent)]',
      )}
    >
      {flight.text}
    </div>
  )
}

/** Draws the values travelling around the panel. Renders nothing when jumping or at rest. */
export function FlightLayer() {
  const { snapshot, phase, plan, speed, token, animated } = usePlayback()
  const flights = useMemo(
    () => (snapshot && plan && animated ? planFlights(snapshot, plan, phase) : []),
    [snapshot, plan, phase, animated],
  )
  if (!plan || flights.length === 0) return null

  const ms = phase === 'read' ? plan.read : phase === 'write' ? plan.write : 0
  const seconds = ms / speed / 1000
  return createPortal(
    flights.map((flight) => <Flight key={`${token}-${phase}-${flight.key}`} flight={flight} seconds={seconds} />),
    document.body,
  )
}
