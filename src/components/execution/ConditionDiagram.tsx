import { Check, X } from 'lucide-react'
import { Diamond, Pill } from './diagramParts'
import { ScaledStage } from './ScaledStage'

interface ConditionDiagramProps {
  keyword: string
  evaluated: string
  result: boolean
}

export function ConditionDiagram({ keyword, evaluated, result }: ConditionDiagramProps) {
  return (
    <ScaledStage width={474} height={190}>
      <svg className="absolute inset-0" width={474} height={190} aria-hidden>
        <g opacity={result ? 0.4 : 1} fill="var(--error)" stroke="var(--error)" strokeWidth="2">
          <line x1="184" y1="95" x2="132" y2="95" strokeDasharray={result ? '5 5' : undefined} />
          <polygon points="124,95 134,90 134,100" stroke="none" />
        </g>
        <g opacity={result ? 1 : 0.4} fill="var(--stack)" stroke="var(--stack)" strokeWidth="2">
          <line x1="290" y1="95" x2="342" y2="95" strokeDasharray={result ? undefined : '5 5'} />
          <polygon points="350,95 340,90 340,100" stroke="none" />
        </g>
      </svg>
      <Pill tone="false" active={!result} style={{ left: 32, top: 78, width: 92, height: 34 }}>
        <X size={14} /> FALSE
      </Pill>
      <Diamond keyword={keyword} text={evaluated} cx={237} cy={95} />
      <Pill tone="true" active={result} style={{ left: 350, top: 78, width: 92, height: 34 }}>
        <Check size={14} /> TRUE
      </Pill>
    </ScaledStage>
  )
}
