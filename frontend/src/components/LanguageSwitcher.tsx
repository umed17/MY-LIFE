import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

type LangCode = 'tg' | 'ru'

const options: {
  code: LangCode
  short: string
  labelKey: 'language.tajik' | 'language.russian'
}[] = [
  { code: 'tg', short: 'TJ', labelKey: 'language.tajik' },
  { code: 'ru', short: 'RU', labelKey: 'language.russian' },
]

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  const active = (i18n.language === 'ru' ? 'ru' : 'tg') as LangCode
  const current = options.find((opt) => opt.code === active) ?? options[0]

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const change = async (code: LangCode) => {
    setOpen(false)
    if (code === active) return
    await i18n.changeLanguage(code)
  }

  return (
    <div ref={rootRef} className={`language-switcher ${open ? 'open' : ''}`}>
      <button
        type="button"
        className="lang-trigger"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        aria-label={t('language.label')}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="lang-trigger-code">{current.short}</span>
        <ChevronDown size={15} className={`lang-chevron ${open ? 'up' : ''}`} aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={listId}
            role="listbox"
            className="lang-dropdown"
            aria-label={t('language.label')}
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.16 }}
          >
            {options.map((opt) => {
              const isActive = opt.code === active
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  className={`lang-option ${isActive ? 'active' : ''}`}
                  onClick={() => change(opt.code)}
                >
                  {opt.short}
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}