import { typeLabel } from '../../../lib/format'
import type { InspectorData } from '../types'

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-6 text-xs">
      <dt className="text-muted">{label}</dt>
      <dd className="font-mono">{value}</dd>
    </div>
  )
}

export function DetailsSection({ data }: { data: InspectorData }) {
  const { info, snapshot, showAddresses } = data

  if (info.kind === 'heap') {
    const { block } = info
    return (
      <dl className="space-y-1">
        <Row label="Lives in" value="Heap" />
        <Row label="Type" value={typeLabel(block.type)} />
        <Row label="State" value={block.status === 'freed' ? 'Freed (do not use)' : 'In use'} />
        {showAddresses && <Row label="Address" value={block.address} />}
      </dl>
    )
  }

  const { variable, frame } = info
  const target = snapshot.heap.find((block) => block.id === variable.pointsTo)
  return (
    <dl className="space-y-1">
      <Row label="Lives in" value={`${frame.function}()`} />
      <Row label="Type" value={typeLabel(variable.type)} />
      {variable.type === 'ptr' && <Row label="Points to" value={target ? (showAddresses ? target.address : target.label) : 'nothing'} />}
      {!variable.initialized && <Row label="State" value="No value yet" />}
    </dl>
  )
}
