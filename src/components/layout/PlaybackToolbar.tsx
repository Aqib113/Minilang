import { Play } from 'lucide-react'
import { ToolbarButton } from '../ui/ToolbarButton'

// Run / Pause is wired up in Stage 2; stepping controls live in the Execution panel header.
export function PlaybackToolbar() {
  return (
    <div className="flex h-11 shrink-0 items-center justify-center border-b border-line bg-chrome px-4">
      <ToolbarButton variant="primary" icon={<Play size={13} fill="currentColor" />} label="Run" />
    </div>
  )
}
