import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { SAMPLE_FILES } from '../data/sampleFiles'
import type { MiniFile } from '../types/files'
import { WorkspaceContext, type MainView, type WorkspaceContextValue } from './workspaceContext'

const NEW_FILE_TEMPLATE = `// Write your MiniLang program here
int x = 1;
print("x is", x);
`

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [files, setFiles] = useState<MiniFile[]>(SAMPLE_FILES)
  const [activeId, setActiveId] = useState(SAMPLE_FILES[0].id)
  const [view, setView] = useState<MainView>('workspace')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [executionOpen, setExecutionOpen] = useState(true)

  const selectFile = useCallback((id: string) => {
    setActiveId(id)
    setView('workspace')
  }, [])

  const updateSource = useCallback((id: string, source: string) => {
    setFiles((current) => current.map((file) => (file.id === id ? { ...file, source } : file)))
  }, [])

  const newFile = useCallback(() => {
    const id = `untitled_${Date.now()}`
    setFiles((current) => {
      const count = current.filter((file) => file.id.startsWith('untitled_')).length + 1
      return [...current, { id, name: `untitled_${count}.mini`, source: NEW_FILE_TEMPLATE }]
    })
    setActiveId(id)
    setView('workspace')
    setSidebarOpen(true)
  }, [])

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((open) => !open)
    setView('workspace')
  }, [])

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      files,
      activeFile: files.find((file) => file.id === activeId) ?? files[0],
      view,
      sidebarOpen,
      executionOpen,
      selectFile,
      updateSource,
      newFile,
      openExample: selectFile,
      toggleSidebar,
      toggleExecution: () => {
        setExecutionOpen((open) => !open)
        setView('workspace')
      },
      openSettings: () => setView('settings'),
      closeSettings: () => setView('workspace'),
    }),
    [files, activeId, view, sidebarOpen, executionOpen, selectFile, updateSource, newFile, toggleSidebar],
  )

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}
