export type AppLanguage = 'tg' | 'ru'

const localeMap: Record<AppLanguage, string> = {
  tg: 'tg-TJ',
  ru: 'ru-RU',
}

export const APP_TIMEZONE = 'Asia/Dushanbe'

export function getIntlLocale(lang: string): string {
  if (lang === 'ru') return localeMap.ru
  return localeMap.tg
}

export function formatDate(
  value: Date | number | string,
  lang: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = value instanceof Date ? value : new Date(value)
  return new Intl.DateTimeFormat(getIntlLocale(lang), {
    timeZone: APP_TIMEZONE,
    ...options,
  }).format(date)
}

export function formatNumber(value: number, lang: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(getIntlLocale(lang), options).format(value)
}

export function formatCurrency(value: number, lang: string): string {
  return new Intl.NumberFormat(getIntlLocale(lang), {
    style: 'currency',
    currency: 'TJS',
    currencyDisplay: 'symbol',
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatTime(value: Date | string, lang: string): string {
  const date = value instanceof Date ? value : new Date(value)
  return new Intl.DateTimeFormat(getIntlLocale(lang), {
    timeZone: APP_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}