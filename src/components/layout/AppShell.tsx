import { FileCode2 } from 'lucide-react'
import { useRef } from 'react'
import { usePlayback } from '../../state/usePlayback'
import { useResizablePanel } from '../../state/useResizablePanel'
import { useWorkspace } from '../../state/useWorkspace'
import { CodeEditor } from '../editor/CodeEditor'
import { FileExplorer } from '../explorer/FileExplorer'
import { ExecutionPanel } from '../execution/ExecutionPanel'
import { SettingsView } from '../settings/SettingsView'
import { ActivityRail } from './ActivityRail'
import { MenuBar } from './MenuBar'
import { PanelResizer } from './PanelResizer'
import { PlaybackToolbar } from './PlaybackToolbar'
import { StatusBar } from './StatusBar'
import { TitleBar } from './TitleBar'

export function AppShell() {
  const { activeFile, view, sidebarOpen, executionOpen, updateSource } = useWorkspace()
  const { snapshot, faultRevealed } = usePlayback()
  const mainRef = useRef<HTMLElement>(null)
  const panel = useResizablePanel(mainRef)

  return (
    <div className="flex h-full min-w-[1000px] flex-col bg-chrome text-fg">
      <TitleBar />
      <MenuBar />
      <PlaybackToolbar />

      <div className="flex min-h-0 flex-1">
        <ActivityRail />
        {view === 'settings' ? (
          <main className="min-w-0 flex-1">
            <SettingsView />
          </main>
        ) : (
          <>
            {sidebarOpen && <FileExplorer />}
            <main ref={mainRef} className="flex min-w-0 flex-1">
              <div className="flex min-w-0 flex-1 flex-col bg-surface">
                <div className="flex h-9 shrink-0 items-center border-b border-line bg-chrome">
                  <div className="flex h-full items-center gap-2 border-t-2 border-t-accent bg-surface px-4 text-xs">
                    <FileCode2 size={13} className="text-warn" />
                    {activeFile.name}
                  </div>
                </div>
                <div className="min-h-0 flex-1">
                  <CodeEditor
                    file={activeFile}
                    activeLine={snapshot?.line}
                    error={faultRevealed ? snapshot?.fault : undefined}
                    onChange={(source) => updateSource(activeFile.id, source)}
                  />
                </div>
              </div>
              {executionOpen && (
                <>
                  <PanelResizer width={panel.width} dragging={panel.dragging} {...panel.handleProps} />
                  <div className="shrink-0" style={{ width: panel.width }}>
                    <ExecutionPanel />
                  </div>
                </>
              )}
            </main>
          </>
        )}
      </div>

      <StatusBar errors={view === 'workspace' && faultRevealed ? 1 : 0} />
    </div>
  )
}
