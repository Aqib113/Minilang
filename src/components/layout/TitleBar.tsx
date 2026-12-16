import { Workflow } from 'lucide-react'
import { useWorkspace } from '../../state/useWorkspace'

export function TitleBar() {
  const { activeFile, view } = useWorkspace()

  return (
    <div className="flex h-9 shrink-0 items-center border-b border-line bg-chrome px-3">
      <div className="flex w-56 items-center gap-2 font-semibold">
        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-accent/15 text-accent">
          <Workflow size={13} />
        </span>
        MiniLang Studio
      </div>
      <div className="flex flex-1 justify-center">
        <span className="rounded-md border border-line bg-surface px-4 py-0.5 text-xs text-muted">
          MiniLang — {view === 'settings' ? 'Settings' : activeFile.name}
        </span>
      </div>
      <div className="w-56" />
    </div>
  )
}
