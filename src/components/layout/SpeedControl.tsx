import { Gauge } from 'lucide-react'
import { useSettings } from '../../state/useSettings'
import { ANIMATION_SPEEDS, formatSpeed } from '../../types/settings'

/** Compact speed slider. It reads and writes the same setting as the Settings page, so the two always agree. */
export function SpeedControl() {
  const { settings, saveSettings } = useSettings()
  const position = ANIMATION_SPEEDS.indexOf(settings.animationSpeed)

  return (
    <label className="flex items-center gap-2 text-xs text-muted" title="Animation speed (also in Settings)">
      <Gauge size={14} />
      <input
        type="range"
        min={0}
        max={ANIMATION_SPEEDS.length - 1}
        step={1}
        value={position}
        onChange={(event) => saveSettings({ ...settings, animationSpeed: ANIMATION_SPEEDS[Number(event.target.value)] })}
        aria-label="Animation speed"
        className="h-1 w-24 accent-accent"
      />
      <span className="w-10 font-mono text-accent">{formatSpeed(settings.animationSpeed)}</span>
    </label>
  )
}
