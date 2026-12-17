import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from 'lucide-react'
import { usePlayback } from '../../state/usePlayback'
import { ToolbarButton } from '../ui/ToolbarButton'

export function PlaybackToolbar() {
  const { playing, togglePlay, index, total, canBack, canNext, back, next, reset } = usePlayback()
  const finished = !playing && total > 0 && index >= total - 1

  return (
    <div className="flex h-11 shrink-0 items-center justify-center gap-2 border-b border-line bg-chrome px-4">
      <ToolbarButton
        variant="primary"
        onClick={togglePlay}
        icon={playing ? <Pause size={13} fill="currentColor" /> : finished ? <RotateCcw size={13} /> : <Play size={13} fill="currentColor" />}
        label={playing ? 'Pause' : finished ? 'Replay' : 'Run'}
      />
      <span className="mx-1 h-5 w-px bg-line" />
      <ToolbarButton onClick={back} disabled={!canBack} icon={<ArrowLeft size={13} />} label="Back" />
      <ToolbarButton onClick={next} disabled={!canNext} icon={<ArrowRight size={13} />} label="Next" />
      <ToolbarButton onClick={reset} disabled={!canBack} icon={<RotateCcw size={13} />} label="Reset" />
    </div>
  )
}
