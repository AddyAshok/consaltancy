import { useEffect } from 'react'
import ConfirmDialog from './components/ConfirmDialog'
import Toaster from './components/Toaster'
import AppRoutes from './routes/AppRoutes'
import { useStore } from './store/useStore'

export default function App() {
  const theme = useStore((s) => s.theme)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return (
    <>
      <AppRoutes />
      <ConfirmDialog />
      <Toaster />
    </>
  )
}
