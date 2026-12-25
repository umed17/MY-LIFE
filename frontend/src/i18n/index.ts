import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import tg from './locales/tg/translation.json'
import ru from './locales/ru/translation.json'

export const LANGUAGE_STORAGE_KEY = 'mylife-lang'

function getInitialLanguage(): 'tg' | 'ru' {
  if (typeof window === 'undefined') return 'tg'
  const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY)
  if (saved === 'ru' || saved === 'tg') return saved
  return 'tg'
}

function applyDocumentLanguage(lang: 'tg' | 'ru') {
  document.documentElement.lang = lang === 'tg' ? 'tg-TJ' : 'ru-RU'
}

const initialLng = getInitialLanguage()
applyDocumentLanguage(initialLng)

i18n.use(initReactI18next).init({
  resources: {
    tg: { translation: tg },
    ru: { translation: ru },
  },
  lng: initialLng,
  fallbackLng: 'tg',
  interpolation: { escapeValue: false },
  returnEmptyString: false,
})

i18n.on('languageChanged', (lang) => {
  const code = lang === 'ru' ? 'ru' : 'tg'
  localStorage.setItem(LANGUAGE_STORAGE_KEY, code)
  applyDocumentLanguage(code)
})

export default i18n