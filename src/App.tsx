import { RouterProvider } from '@tanstack/react-router'
import { router } from './routes/router'
import { SettingsProvider } from './context/SettingsContext'
import { SettingsModal } from './components/settings/SettingsModal'

export default function App() {
  return (
    <SettingsProvider>
      <RouterProvider router={router} />
      <SettingsModal />
    </SettingsProvider>
  )
}
