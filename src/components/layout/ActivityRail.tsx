import { Files, Settings } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { useWorkspace } from '../../state/useWorkspace'

function RailButton({ active, label, onClick, children }: { active: boolean; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={cn(
        'relative flex h-11 w-12 items-center justify-center transition-colors',
        active ? 'bg-accent/10 text-accent' : 'text-faint hover:text-fg',
      )}
    >
      {active && <span className="absolute left-0 top-1.5 h-8 w-0.5 rounded-r bg-accent" />}
      {children}
    </button>
  )
}

export function ActivityRail() {
  const { view, sidebarOpen, toggleSidebar, openSettings, closeSettings } = useWorkspace()

  return (
    <nav className="flex w-12 shrink-0 flex-col justify-between border-r border-line bg-chrome">
      <RailButton
        label="File Explorer"
        active={view === 'workspace' && sidebarOpen}
        onClick={view === 'settings' ? closeSettings : toggleSidebar}
      >
        <Files size={20} strokeWidth={1.75} />
      </RailButton>
      <RailButton label="Settings" active={view === 'settings'} onClick={view === 'settings' ? closeSettings : openSettings}>
        <Settings size={20} strokeWidth={1.75} />
      </RailButton>
    </nav>
  )
}
