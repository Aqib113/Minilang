import { createContext } from 'react'
import { DEFAULT_SETTINGS, type Settings } from '../types/settings'

export interface SettingsContextValue {
  settings: Settings
  saveSettings: (next: Settings) => void
  resetSettings: () => void
}

export const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  saveSettings: () => {},
  resetSettings: () => {},
})
