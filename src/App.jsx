import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import ConfirmDialog from './components/ui/ConfirmDialog'
import Toaster from './components/ui/Toaster'
import AppRoutes from './routes/AppRoutes'
import { useStore } from './store/useStore'

export default function App() {
  const theme = useStore((s) => s.theme)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return (
    <MotionConfig reducedMotion="user">
      <AppRoutes />
      <ConfirmDialog />
      <Toaster />
    </MotionConfig>
  )
}
