import { Check, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useSettings } from '../../state/useSettings'
import { useWorkspace } from '../../state/useWorkspace'
import {
  ANIMATION_SPEEDS,
  BASE_STEP_INTERVAL_MS,
  DEFAULT_SETTINGS,
  FONT_SIZE_RANGE,
  LOOP_LIMIT_RANGE,
  type Settings,
  type ThemeMode,
} from '../../types/settings'
import { Toggle } from '../ui/Toggle'

function SettingRow({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-8 border-b border-line py-3.5">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="mt-1 text-xs text-muted">{description}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

const inputClass =
  'h-9 w-44 rounded-md border border-line-strong bg-surface px-3 font-mono text-sm outline-none focus:border-accent'

export function SettingsView() {
  const { settings, saveSettings } = useSettings()
  const { closeSettings } = useWorkspace()
  const [draft, setDraft] = useState<Settings>(settings)
  const [saved, setSaved] = useState(false)

  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setSaved(false)
  }

  const speedIndex = ANIMATION_SPEEDS.indexOf(draft.animationSpeed)
  const stepInterval = Math.round(BASE_STEP_INTERVAL_MS / draft.animationSpeed)

  return (
    <div className="flex h-full flex-col overflow-auto bg-surface">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-8 py-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold">Settings</h1>
            <p className="mt-1 text-xs text-muted">Appearance, editor, playback and safety options.</p>
          </div>
          <button
            type="button"
            onClick={closeSettings}
            aria-label="Close settings"
            className="rounded-md p-1.5 text-muted hover:bg-raised hover:text-fg"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mt-4">
          <SettingRow title="Theme" description="Specifies the colour theme of the workspace.">
            <select
              value={draft.theme}
              onChange={(event) => update('theme', event.target.value as ThemeMode)}
              className={inputClass}
            >
              <option value="dark">Dark (Default)</option>
              <option value="light">Light</option>
            </select>
          </SettingRow>

          <SettingRow title="Editor Font Size" description="Controls the font size in pixels for the code editor.">
            <div className="relative">
              <input
                type="number"
                min={FONT_SIZE_RANGE.min}
                max={FONT_SIZE_RANGE.max}
                value={draft.editorFontSize}
                onChange={(event) => update('editorFontSize', Number(event.target.value))}
                className={inputClass}
              />
              <span className="pointer-events-none absolute right-3 top-2 font-mono text-xs text-faint">px</span>
            </div>
          </SettingRow>

          <SettingRow title="Animation Speed" description="Adjust playback and transition speed of the memory diagrams.">
            <div className="w-64">
              <div className="mb-2 flex justify-between font-mono text-xs">
                <span className="text-accent">{draft.animationSpeed.toFixed(1)}x</span>
                <span className="text-faint">Step Interval: {stepInterval}ms</span>
              </div>
              <input
                type="range"
                min={0}
                max={ANIMATION_SPEEDS.length - 1}
                step={1}
                value={speedIndex}
                onChange={(event) => update('animationSpeed', ANIMATION_SPEEDS[Number(event.target.value)])}
                aria-label="Animation speed"
                className="w-full accent-accent"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-faint">
                {ANIMATION_SPEEDS.map((speed) => (
                  <span key={speed}>{speed.toFixed(1)}x</span>
                ))}
              </div>
            </div>
          </SettingRow>

          <SettingRow
            title="Show Virtual Addresses (0xheap01)"
            description="Display memory addresses next to heap boxes and pointers. Hidden by default for beginners."
          >
            <Toggle
              checked={draft.showVirtualAddresses}
              onChange={(value) => update('showVirtualAddresses', value)}
              label="Show virtual addresses"
            />
          </SettingRow>

          <SettingRow title="Infinite Loop Safety Limit" description="Stops runaway loops automatically so the app never freezes.">
            <div className="relative">
              <input
                type="number"
                min={LOOP_LIMIT_RANGE.min}
                max={LOOP_LIMIT_RANGE.max}
                step={100}
                value={draft.loopSafetyLimit}
                onChange={(event) => update('loopSafetyLimit', Number(event.target.value))}
                className={`${inputClass} pr-14`}
              />
              <span className="pointer-events-none absolute right-3 top-2 font-mono text-xs text-faint">steps</span>
            </div>
          </SettingRow>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          {saved && (
            <span className="flex items-center gap-1 text-xs text-stack">
              <Check size={14} /> Saved
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setDraft(DEFAULT_SETTINGS)
              setSaved(false)
            }}
            className="h-9 rounded-md border border-line-strong px-4 text-xs font-medium hover:bg-raised"
          >
            Reset to Defaults
          </button>
          <button
            type="button"
            onClick={() => {
              saveSettings(draft)
              setSaved(true)
            }}
            className="h-9 rounded-md bg-accent px-4 text-xs font-semibold text-chrome hover:brightness-110"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  )
}
