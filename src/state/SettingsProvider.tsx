import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ANIMATION_SPEEDS,
  DEFAULT_SETTINGS,
  FONT_SIZE_RANGE,
  LOOP_LIMIT_RANGE,
  type Settings,
} from '../types/settings'
import { SettingsContext, type SettingsContextValue } from './settingsContext'

const STORAGE_KEY = 'minilang.settings'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function sanitize(raw: Partial<Settings>): Settings {
  return {
    theme: raw.theme === 'light' ? 'light' : 'dark',
    editorFontSize: clamp(
      Number(raw.editorFontSize ?? DEFAULT_SETTINGS.editorFontSize),
      FONT_SIZE_RANGE.min,
      FONT_SIZE_RANGE.max,
    ),
    animationSpeed: ANIMATION_SPEEDS.includes(raw.animationSpeed as never)
      ? (raw.animationSpeed as Settings['animationSpeed'])
      : DEFAULT_SETTINGS.animationSpeed,
    showVirtualAddresses: Boolean(raw.showVirtualAddresses ?? DEFAULT_SETTINGS.showVirtualAddresses),
    loopSafetyLimit: clamp(
      Number(raw.loopSafetyLimit ?? DEFAULT_SETTINGS.loopSafetyLimit),
      LOOP_LIMIT_RANGE.min,
      LOOP_LIMIT_RANGE.max,
    ),
  }
}

function load(): Settings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? sanitize(JSON.parse(stored)) : DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(load)

  // Layout effect so the theme attribute is set before Monaco (a passive effect) reads the CSS variables.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = settings.theme
  }, [settings.theme])

  const saveSettings = useCallback((next: Settings) => {
    const clean = sanitize(next)
    setSettings(clean)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clean))
  }, [])

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  const value = useMemo<SettingsContextValue>(
    () => ({ settings, saveSettings, resetSettings }),
    [settings, saveSettings, resetSettings],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
