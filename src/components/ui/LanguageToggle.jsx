import { useStore } from '../../store/useStore'

export default function LanguageToggle() {
  const { language, setLanguage } = useStore()
  return (
    <div role="group" aria-label="Language" className="inline-flex shrink-0 rounded-xl border bg-raised p-1">
      {[['en', 'English'], ['hi', 'हिंदी']].map(([code, label]) => (
        <button
          key={code} type="button" lang={code} aria-pressed={language === code} onClick={() => setLanguage(code)}
          className={`h-9 rounded-lg px-3 text-sm font-semibold transition ${language === code ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
