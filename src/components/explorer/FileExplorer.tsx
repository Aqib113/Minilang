import { ChevronDown, ChevronRight, FileCode2, FolderOpen } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../lib/cn'
import { useWorkspace } from '../../state/useWorkspace'

export function FileExplorer() {
  const { files, activeFile, selectFile } = useWorkspace()
  const [expanded, setExpanded] = useState(true)

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-line bg-panel">
      <div className="flex h-9 items-center px-4 text-[10px] font-semibold uppercase tracking-widest text-muted">
        File Explorer
      </div>
      <button
        type="button"
        onClick={() => setExpanded((open) => !open)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-left text-xs font-medium hover:bg-raised"
      >
        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <FolderOpen size={14} className="text-accent" />
        project
      </button>
      {expanded && (
        <ul className="flex flex-col gap-0.5 px-2 pb-2">
          {files.map((file) => {
            const active = file.id === activeFile.id
            return (
              <li key={file.id}>
                <button
                  type="button"
                  onClick={() => selectFile(file.id)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-md border py-1 pl-6 pr-2 text-left text-xs transition-colors',
                    active
                      ? 'border-accent/50 bg-accent/10 text-accent'
                      : 'border-transparent text-fg hover:bg-raised',
                  )}
                >
                  <FileCode2 size={13} className={active ? 'text-accent' : 'text-warn'} />
                  <span className="truncate">{file.name}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </aside>
  )
}
