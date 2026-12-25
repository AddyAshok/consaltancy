import { useStore } from '../store/useStore'
import { translate } from '../utils/i18n'

/** Hindi applies to the worker app; Admin and Company stay in English. */
export function useT() {
  const language = useStore((s) => (s.session?.role === 'worker' ? s.language : 'en'))
  return (key, params) => translate(language, key, params)
}
