import { Fragment } from 'react'
import type { StaticPreview } from '../../data/staticPreview'
import { cn } from '../../lib/cn'

function renderTrace(text: string) {
  return text.split(/(\*\*.+?\*\*|\[\[.+?\]\])/g).map((part, index) => {
    if (part.startsWith('**')) return <strong key={index} className="font-bold text-fg">{part.slice(2, -2)}</strong>
    if (part.startsWith('[[')) return <span key={index} className="font-semibold text-stack">{part.slice(2, -2)}</span>
    return <Fragment key={index}>{part}</Fragment>
  })
}

export function TraceBar({ preview }: { preview: StaticPreview }) {
  const { error } = preview

  return (
    <footer
      className={cn(
        'shrink-0 border-t bg-trace px-5 py-2.5 font-mono text-xs leading-relaxed',
        error ? 'border-error/50' : 'border-line',
      )}
    >
      {preview.output.length > 0 && (
        <p className="mb-1 text-muted">
          <span className="font-bold text-accent">Output:</span> {preview.output.join('  ')}
        </p>
      )}
      <p className={error ? 'text-error' : 'text-muted'}>
        <span className={cn('font-bold', error ? 'text-error' : 'text-accent')}>{error ? 'Error:' : 'Trace:'}</span>{' '}
        {renderTrace(preview.trace)}
        {error && (
          <>
            {' '}
            <span className="font-bold">Fix:</span> {error.fix}
          </>
        )}
      </p>
    </footer>
  )
}
