import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { APP_TIMEZONE } from '../lib/format'

export function useGreeting() {
  const { t } = useTranslation()

  return useMemo(() => {
    const hour = Number(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: APP_TIMEZONE,
        hour: 'numeric',
        hour12: false,
      }).format(new Date()),
    )
    if (hour < 12) return t('dashboard.goodMorning')
    if (hour < 18) return t('dashboard.goodAfternoon')
    return t('dashboard.goodEvening')
  }, [t])
}