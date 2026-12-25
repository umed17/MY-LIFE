import { motion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { registerRequest, saveAppState } from '../api/auth'
import { setToken } from '../api/client'
import { LanguageSwitcher } from '../components/LanguageSwitcher'
import { authErrorMessage, useAuth } from '../store/AuthContext'
import { loadState, mergeAppState, STORAGE_KEY } from '../store/storage'
import type { AppState } from '../types'

type Mode = 'login' | 'register'

function hasLocalData(state: Pick<AppState, 'goals' | 'tasks' | 'habits' | 'transactions' | 'journal' | 'visions' | 'dailyFocus'>) {
  return (
    state.goals.length > 0 ||
    state.tasks.length > 0 ||
    state.habits.length > 0 ||
    state.transactions.length > 0 ||
    state.journal.length > 0 ||
    state.visions.length > 0 ||
    state.dailyFocus.trim().length > 0
  )
}

export function AuthPage({ mode }: { mode: Mode }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user, ready, login, establishSession } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (ready && user) return <Navigate to="/" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError(t('auth.errors.invalidName'))
        return
      }
      if (password !== confirm) {
        setError(t('auth.errors.passwordMismatch'))
        return
      }
    }

    setSubmitting(true)
    try {
      if (mode === 'register') {
        const { token, user: newUser } = await registerRequest(name, email, password)
        setToken(token)
        const local = loadState()
        if (hasLocalData(local)) {
          const merged = mergeAppState({
            ...local,
            profile: {
              ...local.profile,
              email: email.trim().toLowerCase(),
              displayName: name.trim(),
            },
          })
          await saveAppState(merged)
          localStorage.removeItem(STORAGE_KEY)
        }
        establishSession(token, newUser)
      } else {
        await login(email, password)
      }
      navigate('/', { replace: true })
    } catch (err) {
      setError(authErrorMessage(t, err))
    } finally {
      setSubmitting(false)
    }
  }

  const isLogin = mode === 'login'

  return (
    <div className="auth-page">
      <header className="auth-top">
        <span className="brand-inline">{t('brand')}</span>
        <LanguageSwitcher />
      </header>

      <motion.div
        className="auth-card glass-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1>{isLogin ? t('auth.loginTitle') : t('auth.registerTitle')}</h1>
        <p className="muted">{isLogin ? t('auth.loginSubtitle') : t('auth.registerSubtitle')}</p>

        <form className="form-grid auth-form" onSubmit={submit}>
          {!isLogin && (
            <label>
              {t('auth.name')}
              <input
                className="field"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={2}
                required
              />
            </label>
          )}
          <label>
            {t('auth.email')}
            <input
              className="field"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            {t('auth.password')}
            <input
              className="field"
              type="password"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </label>
          {isLogin && (
            <p className="auth-forgot">
              <Link to="/forgot-password">{t('auth.forgotPassword')}</Link>
            </p>
          )}
          {!isLogin && (
            <label>
              {t('auth.confirmPassword')}
              <input
                className="field"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                minLength={6}
                required
              />
            </label>
          )}
          {error && (
            <>
              <p className="form-error">{error}</p>
              {isLogin && (
                <p className="auth-forgot-hint muted">
                  {t('auth.forgotHint')}{' '}
                  <Link to="/forgot-password">{t('auth.forgotPassword')}</Link>
                </p>
              )}
            </>
          )}
          <button type="submit" className="btn primary auth-submit" disabled={submitting}>
            {submitting ? t('common.loading') : isLogin ? t('auth.login') : t('auth.register')}
          </button>
        </form>

        <p className="auth-switch muted">
          {isLogin ? t('auth.noAccount') : t('auth.hasAccount')}{' '}
          <Link to={isLogin ? '/register' : '/login'}>
            {isLogin ? t('auth.register') : t('auth.login')}
          </Link>
        </p>
      </motion.div>
    </div>
  )
}