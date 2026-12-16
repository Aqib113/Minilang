import { Diamond, MiniBox, Pill } from './diagramParts'
import { ScaledStage } from './ScaledStage'
import type { ProcessingPreview } from '../../data/staticPreview'

type LoopPreview = Extract<ProcessingPreview, { kind: 'loop' }>

export function LoopDiagram({ loop }: { loop: LoopPreview }) {
  const { result } = loop
  const boxVariables = [loop.loopVariable, ...loop.watching]

  return (
    <ScaledStage width={474} height={213}>
      <svg className="absolute inset-0" width={474} height={213} aria-hidden>
        {/* body -> condition */}
        <line x1="229" y1="88" x2="320" y2="88" stroke="var(--stack)" strokeWidth="2" opacity={result ? 1 : 0.35} />
        {/* re-check arc: condition -> back to the loop body */}
        <g stroke="var(--stack)" strokeWidth="1.8" strokeDasharray="5 4" fill="none" opacity={result ? 1 : 0.3}>
          <path d="M180 52 C 180 30, 205 20, 239 20" />
          <path d="M306 20 C 335 20, 367 24, 367 38" />
        </g>
        {/* condition false -> exit */}
        <path
          d="M367 137 V 182 Q 367 191 358 191 H 238"
          stroke="var(--error)" strokeWidth="1.8" fill="none"
          strokeDasharray={result ? '5 4' : undefined} opacity={result ? 0.55 : 1}
        />
      </svg>

      <Pill tone="neutral" style={{ left: 12, top: 58, width: 96, height: 30 }}>
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        <span className="whitespace-nowrap text-[13px] font-medium">
          {loop.loopVariable.name} = {loop.loopVariable.value}
        </span>
      </Pill>
      <Pill tone="neutral" style={{ left: 20, top: 94, width: 82, height: 22 }}>
        <span className="font-sans text-[10px] font-medium">Iteration #{loop.iteration}</span>
      </Pill>

      <div
        className="absolute flex items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-card"
        style={{ left: 138, top: 56, width: 96, height: 62 }}
      >
        {boxVariables.map((variable) => (
          <MiniBox key={variable.name} name={variable.name} value={variable.value} />
        ))}
      </div>

      <Pill tone="true" active={result} style={{ left: 256, top: 64, width: 48, height: 22 }}>
        TRUE
      </Pill>
      <Pill tone="neutral" style={{ left: 239, top: 10, width: 67, height: 20, borderColor: 'color-mix(in srgb, var(--stack) 70%, transparent)', color: 'var(--stack)' }}>
        re-check
      </Pill>

      <Diamond keyword={loop.keyword} text={loop.evaluated} cx={367} cy={88} />

      <span
        className="absolute font-mono text-[11px] font-semibold tracking-wide text-error"
        style={{ left: 376, top: 160, opacity: result ? 0.55 : 1 }}
      >
        FALSE
      </span>
      <Pill
        tone={result ? 'neutral' : 'false'}
        active={!result}
        style={{ left: 143, top: 180, width: 95, height: 24, color: result ? 'var(--fg-faint)' : undefined }}
      >
        <span className="h-3 w-0.5 rounded bg-current" />
        EXIT LOOP
      </Pill>
    </ScaledStage>
  )
}
