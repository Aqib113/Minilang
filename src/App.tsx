import { AppShell } from './components/layout/AppShell'
import { SettingsProvider } from './state/SettingsProvider'
import { WorkspaceProvider } from './state/WorkspaceProvider'

export default function App() {
  return (
    <SettingsProvider>
      <WorkspaceProvider>
        <AppShell />
      </WorkspaceProvider>
    </SettingsProvider>
  )
}
