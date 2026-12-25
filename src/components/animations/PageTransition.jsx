import { Suspense } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLocation, useOutlet } from 'react-router-dom'
import { useFirstLoad } from '../../hooks/useFirstLoad'
import PageSkeleton from '../ui/Skeleton'

/** Shows a skeleton the first time each page is opened, and while its code loads. */
function FirstLoad({ path, children }) {
  return useFirstLoad(path) ? <PageSkeleton /> : <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
}

/** Fades and slides each route in. useOutlet keeps the leaving page rendered while it fades out. */
export default function PageTransition() {
  const { pathname } = useLocation()
  const outlet = useOutlet()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        <FirstLoad path={pathname}>{outlet}</FirstLoad>
      </motion.div>
    </AnimatePresence>
  )
}
