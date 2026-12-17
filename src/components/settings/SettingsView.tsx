import { Check, ChevronDown, Code2, LayoutPanelLeft, Search, SettingsIcon, ShieldCheck, X, type LucideIcon } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { useSettings } from '../../state/useSettings'
import { useWorkspace } from '../../state/useWorkspace'
import {
  ANIMATION_SPEEDS,
  BASE_STEP_INTERVAL_MS,
  DEFAULT_SETTINGS,
  FONT_SIZE_RANGE,
  formatSpeed,
  LOOP_LIMIT_RANGE,
  type AnimationSpeed,
  type Settings,
  type ThemeMode,
} from '../../types/settings'
import { Toggle } from '../ui/Toggle'

type SectionId = 'general' | 'editor' | 'memory' | 'safety'

interface Section {
  id: SectionId
  label: string
  title: string
  subtitle: string
  icon: LucideIcon
}

const SECTIONS: Section[] = [
  {
    id: 'general',
    label: 'General',
    title: 'General & Runtime Configuration',
    subtitle: 'Manage workbench appearance, editor execution parameters, and visualizer behavior.',
    icon: SettingsIcon,
  },
  { id: 'editor', label: 'Editor', title: 'Editor', subtitle: 'How the code editor looks and feels.', icon: Code2 },
  {
    id: 'memory',
    label: 'Memory Visualizer',
    title: 'Memory Visualizer',
    subtitle: 'What the execution panel shows and how fast it plays.',
    icon: LayoutPanelLeft,
  },
  { id: 'safety', label: 'Safety Limits', title: 'Safety Limits', subtitle: 'Guards that keep the app responsive.', icon: ShieldCheck },
]

const THEME_PRESETS: Record<ThemeMode, string> = {
  dark: 'Jet Black / Cyan Glow',
  light: 'Paper White / Sky Blue',
}

const speedWord = (speed: AnimationSpeed) => (speed === 1 ? ' (Normal)' : speed < 1 ? ' (Slow)' : ' (Fast)')

interface Row {
  id: string
  title: string
  description: string
  sections: SectionId[]
  control: ReactNode
  extra?: ReactNode
}

const inputClass =
  'h-9 w-44 rounded-md border border-line-strong bg-surface px-3 font-mono text-sm outline-none focus:border-accent'

export function SettingsView() {
  const { settings, saveSettings } = useSettings()
  const { closeSettings } = useWorkspace()
  const [draft, setDraft] = useState<Settings>(settings)
  const [saved, setSaved] = useState(false)
  const [section, setSection] = useState<SectionId>('general')
  const [query, setQuery] = useState('')

  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setSaved(false)
  }

  // Speed applies immediately (it is shared with the toolbar slider), so it is read from the live setting.
  const speed = settings.animationSpeed
  const speedIndex = ANIMATION_SPEEDS.indexOf(speed)
  const stepInterval = Math.round(BASE_STEP_INTERVAL_MS / speed)

  const rows: Row[] = [
    {
      id: 'theme',
      title: 'Theme',
      description: 'Specifies the visual color theme of the IDE workspace.',
      sections: ['general'],
      control: (
        <div className="relative">
          <select
            value={draft.theme}
            onChange={(event) => update('theme', event.target.value as ThemeMode)}
            className={cn(inputClass, 'w-52 cursor-pointer appearance-none pr-8 font-sans')}
          >
            <option value="dark">Dark (Default)</option>
            <option value="light">Light</option>
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-3 top-2.5 text-muted" />
        </div>
      ),
      extra: (
        <span className="flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1 text-[10px] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Theme preset: {THEME_PRESETS[draft.theme]}
        </span>
      ),
    },
    {
      id: 'font',
      title: 'Editor Font Size',
      description: 'Controls the font size in pixels for the code editor pane.',
      sections: ['general', 'editor'],
      control: (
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
      ),
    },
    {
      id: 'speed',
      title: 'Animation Speed',
      description: 'Adjust the playback and transition speed of execution state diagrams.',
      sections: ['general', 'memory'],
      control: (
        <div className="w-72">
          <div className="mb-2 flex justify-between font-mono text-xs">
            <span className="text-accent">
              {formatSpeed(speed)}
              {speedWord(speed)}
            </span>
            <span className="text-faint">Step Interval: {stepInterval}ms</span>
          </div>
          <input
            type="range"
            min={0}
            max={ANIMATION_SPEEDS.length - 1}
            step={1}
            value={speedIndex}
            onChange={(event) => saveSettings({ ...settings, animationSpeed: ANIMATION_SPEEDS[Number(event.target.value)] })}
            aria-label="Animation speed"
            className="w-full accent-accent"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-faint">
            {ANIMATION_SPEEDS.map((value) => (
              <span key={value} className={value === speed ? 'text-accent' : undefined}>
                {formatSpeed(value)}
              </span>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 'addresses',
      title: 'Show Virtual Addresses (0xheap01)',
      description: 'Display memory segment addresses in the STACK and HEAP visualizer. Hidden by default for beginners.',
      sections: ['general', 'memory'],
      control: (
        <Toggle
          checked={draft.showVirtualAddresses}
          onChange={(value) => update('showVirtualAddresses', value)}
          label="Show virtual addresses"
        />
      ),
    },
    {
      id: 'loop-limit',
      title: 'Infinite Loop Safety Limit',
      description: 'Stops runaway loops automatically so the app never freezes.',
      sections: ['general', 'safety'],
      control: (
        <div className="relative">
          <input
            type="number"
            min={LOOP_LIMIT_RANGE.min}
            max={LOOP_LIMIT_RANGE.max}
            step={100}
            value={draft.loopSafetyLimit}
            onChange={(event) => update('loopSafetyLimit', Number(event.target.value))}
            className={cn(inputClass, 'pr-14')}
          />
          <span className="pointer-events-none absolute right-3 top-2 font-mono text-xs text-faint">steps</span>
        </div>
      ),
    },
  ]

  const searching = query.trim().length > 0
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return rows.filter((row) =>
      searching ? `${row.title} ${row.description}`.toLowerCase().includes(needle) : row.sections.includes(section),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, section, draft, settings.animationSpeed])

  const active = SECTIONS.find((candidate) => candidate.id === section) ?? SECTIONS[0]

  return (
    <div className="flex h-full bg-surface">
      <aside className="flex w-60 shrink-0 flex-col gap-3 border-r border-line bg-panel p-3">
        <label className="flex h-9 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-muted focus-within:border-accent">
          <Search size={14} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search settings..."
            aria-label="Search settings"
            className="min-w-0 flex-1 select-text bg-transparent text-xs text-fg outline-none placeholder:text-faint"
          />
        </label>

        <nav className="flex flex-col gap-1">
          {SECTIONS.map(({ id, label, icon: Icon }) => {
            const current = !searching && id === section
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSection(id)
                  setQuery('')
                }}
                className={cn(
                  'flex h-9 items-center gap-2.5 rounded-lg border px-3 text-left text-xs transition-colors',
                  current ? 'border-accent/60 bg-accent/10 text-accent' : 'border-transparent text-fg hover:bg-raised',
                )}
              >
                <Icon size={14} />
                <span className="flex-1">{label}</span>
                {current && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
              </button>
            )
          })}
        </nav>

        <div className="mt-2 rounded-lg border border-line bg-surface p-3 text-[11px] leading-relaxed text-muted">
          <p className="mb-1 font-medium text-accent">Configuration Scope</p>
          Settings are saved on this device and applied to every workspace.
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-8 py-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="mb-1.5 text-[11px] text-muted">
                <span className="text-accent">Settings</span> / {searching ? 'Search results' : active.title}
              </p>
              <h1 className="text-xl font-semibold">{searching ? `Results for “${query.trim()}”` : active.title}</h1>
              <p className="mt-1 text-xs text-muted">{searching ? `${visible.length} matching setting${visible.length === 1 ? '' : 's'}` : active.subtitle}</p>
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

          <div className="mt-3 flex-1">
            {visible.length === 0 && <p className="py-10 text-center text-xs text-faint">No settings match your search.</p>}
            {visible.map((row) => (
              <div key={row.id} className="flex items-center justify-between gap-8 border-b border-line py-4">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">{row.title}</h3>
                  <p className="mt-1 text-xs text-muted">{row.description}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  {row.control}
                  {row.extra}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-line pt-4">
            {saved && (
              <span className="flex items-center gap-1 text-xs text-stack">
                <Check size={14} /> Saved
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setDraft(DEFAULT_SETTINGS)
                saveSettings({ ...settings, animationSpeed: DEFAULT_SETTINGS.animationSpeed })
                setSaved(false)
              }}
              className="h-9 rounded-md border border-line-strong px-4 text-xs font-medium hover:bg-raised"
            >
              Reset to Defaults
            </button>
            <button
              type="button"
              onClick={() => {
                saveSettings({ ...draft, animationSpeed: settings.animationSpeed })
                setSaved(true)
              }}
              className="h-9 rounded-md bg-accent px-4 text-xs font-semibold text-chrome hover:brightness-110"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
