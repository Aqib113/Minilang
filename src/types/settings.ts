export type ThemeMode = 'dark' | 'light'
export type AnimationSpeed = 0.5 | 1 | 2

export interface Settings {
  theme: ThemeMode
  editorFontSize: number
  animationSpeed: AnimationSpeed
  showVirtualAddresses: boolean
  loopSafetyLimit: number
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  editorFontSize: 14,
  animationSpeed: 1,
  showVirtualAddresses: false,
  loopSafetyLimit: 1000,
}

export const ANIMATION_SPEEDS: readonly AnimationSpeed[] = [0.5, 1, 2]
export const BASE_STEP_INTERVAL_MS = 400
export const FONT_SIZE_RANGE = { min: 10, max: 28 } as const
export const LOOP_LIMIT_RANGE = { min: 100, max: 10000 } as const
