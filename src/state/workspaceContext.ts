import { createContext } from 'react'
import type { MiniFile } from '../types/files'

export type MainView = 'workspace' | 'settings'

export interface WorkspaceContextValue {
  files: MiniFile[]
  activeFile: MiniFile
  view: MainView
  sidebarOpen: boolean
  executionOpen: boolean
  selectFile: (id: string) => void
  updateSource: (id: string, source: string) => void
  newFile: () => void
  openExample: (id: string) => void
  toggleSidebar: () => void
  toggleExecution: () => void
  openSettings: () => void
  closeSettings: () => void
}

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)
