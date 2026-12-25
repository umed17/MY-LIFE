import { Navigate, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { isNetlifyStandalone } from '../lib/appMode'
import { useAuth } from '../store/AuthContext'

export function ProtectedRoute() {
  const { user, ready } = useAuth()
  const { t } = useTranslation()

  if (isNetlifyStandalone) return <Outlet />

  if (!ready) {
    return (
      <div className="auth-loading">
        <p>{t('common.loading')}</p>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  return <Outlet />
}