import { AppShell } from './components/layout/AppShell'
import { InspectorProvider } from './features/inspector/InspectorProvider'
import { PlaybackProvider } from './state/PlaybackProvider'
import { SettingsProvider } from './state/SettingsProvider'
import { WorkspaceProvider } from './state/WorkspaceProvider'

export default function App() {
  return (
    <SettingsProvider>
      <WorkspaceProvider>
        <PlaybackProvider>
          <InspectorProvider>
            <AppShell />
          </InspectorProvider>
        </PlaybackProvider>
      </WorkspaceProvider>
    </SettingsProvider>
  )
}
