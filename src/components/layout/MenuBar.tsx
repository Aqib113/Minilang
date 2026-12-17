import { Fragment, useEffect, useRef, useState } from 'react'
import { EXAMPLE_FILES } from '../../data/sampleFiles'
import { cn } from '../../lib/cn'
import { usePlayback } from '../../state/usePlayback'
import { useWorkspace } from '../../state/useWorkspace'

type MenuEntry =
  | { type: 'item'; label: string; shortcut?: string; onSelect?: () => void }
  | { type: 'heading'; label: string }
  | { type: 'divider' }

interface MenuDefinition {
  label: string
  entries: MenuEntry[]
}

export function MenuBar() {
  const { newFile, openExample, toggleSidebar, toggleExecution, openSettings } = useWorkspace()
  const { playing, togglePlay, next, back, reset } = usePlayback()
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!openMenu) return
    const close = (event: MouseEvent) => {
      if (!barRef.current?.contains(event.target as Node)) setOpenMenu(null)
    }
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpenMenu(null)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [openMenu])

  // Edit and Help entries are placeholders for now.
  const menus: MenuDefinition[] = [
    {
      label: 'File',
      entries: [
        { type: 'item', label: 'New .mini File', shortcut: 'Ctrl+N', onSelect: newFile },
        { type: 'divider' },
        { type: 'heading', label: 'Open Beginner Example' },
        ...EXAMPLE_FILES.map<MenuEntry>((file) => ({
          type: 'item',
          label: file.name,
          onSelect: () => openExample(file.id),
        })),
      ],
    },
    {
      label: 'Edit',
      entries: [
        { type: 'item', label: 'Undo', shortcut: 'Ctrl+Z' },
        { type: 'item', label: 'Redo', shortcut: 'Ctrl+Y' },
      ],
    },
    {
      label: 'Run',
      entries: [
        { type: 'item', label: playing ? 'Pause' : 'Run', shortcut: 'F5', onSelect: togglePlay },
        { type: 'item', label: 'Step Next', shortcut: 'F10', onSelect: next },
        { type: 'item', label: 'Step Back', shortcut: 'Shift+F10', onSelect: back },
        { type: 'divider' },
        { type: 'item', label: 'Reset', onSelect: reset },
      ],
    },
    {
      label: 'View',
      entries: [
        { type: 'item', label: 'Toggle File Explorer', onSelect: toggleSidebar },
        { type: 'item', label: 'Toggle Execution Panel', onSelect: toggleExecution },
        { type: 'item', label: 'Settings', onSelect: openSettings },
      ],
    },
    {
      label: 'Help',
      entries: [
        { type: 'item', label: 'Language Quick Reference' },
        { type: 'item', label: 'About MiniLang' },
      ],
    },
  ]

  return (
    <div ref={barRef} className="relative z-30 flex h-8 shrink-0 items-center gap-0.5 border-b border-line bg-chrome px-2">
      {menus.map((menu) => (
        <div key={menu.label} className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === menu.label ? null : menu.label)}
            onMouseEnter={() => openMenu && setOpenMenu(menu.label)}
            className={cn(
              'rounded px-2.5 py-1 text-xs transition-colors hover:bg-raised',
              openMenu === menu.label && 'bg-raised text-accent',
            )}
          >
            {menu.label}
          </button>
          {openMenu === menu.label && (
            <div className="ml-fade-in absolute left-0 top-full mt-1 min-w-56 rounded-lg border border-line-strong bg-panel p-1 shadow-2xl shadow-black/40">
              {menu.entries.map((entry, index) => (
                <Fragment key={index}>
                  {entry.type === 'divider' && <div className="my-1 border-t border-line" />}
                  {entry.type === 'heading' && (
                    <div className="px-3 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-faint">
                      {entry.label}
                    </div>
                  )}
                  {entry.type === 'item' && (
                    <button
                      type="button"
                      disabled={!entry.onSelect}
                      onClick={() => {
                        entry.onSelect?.()
                        setOpenMenu(null)
                      }}
                      className="flex w-full items-center justify-between gap-6 rounded px-3 py-1.5 text-left text-xs enabled:hover:bg-accent/15 enabled:hover:text-accent disabled:cursor-default disabled:text-faint"
                    >
                      <span>{entry.label}</span>
                      {entry.shortcut && <span className="font-mono text-[10px] text-faint">{entry.shortcut}</span>}
                    </button>
                  )}
                </Fragment>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
