import { motion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { forgotPasswordRequest, resetPasswordRequest } from '../api/auth'
import { LanguageSwitcher } from '../components/LanguageSwitcher'
import { authErrorMessage, useAuth } from '../store/AuthContext'
import { ApiError } from '../api/client'

type Step = 'request' | 'reset'

export function ForgotPasswordPage() {
  const { t } = useTranslation()
  const { user, ready } = useAuth()

  const [step, setStep] = useState<Step>('request')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (ready && user) return <Navigate to="/" replace />

  const requestCode = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setSubmitting(true)
    try {
      await forgotPasswordRequest(email)
      setInfo(t('auth.resetCodeSent'))
      setStep('reset')
    } catch (err) {
      setError(authErrorMessage(t, err))
    } finally {
      setSubmitting(false)
    }
  }

  const resetPassword = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (password !== confirm) {
      setError(t('auth.errors.passwordMismatch'))
      return
    }
    setSubmitting(true)
    try {
      await resetPasswordRequest(email, code, password)
      setDone(true)
      setInfo(t('auth.passwordResetSuccess'))
    } catch (err) {
      if (err instanceof ApiError && err.code === 'INVALID_CODE') {
        setError(t('auth.errors.invalidCode'))
      } else {
        setError(authErrorMessage(t, err))
      }
    } finally {
      setSubmitting(false)
    }
  }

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
        <h1>{t('auth.forgotTitle')}</h1>
        <p className="muted">{t('auth.forgotSubtitle')}</p>

        {step === 'request' ? (
          <form className="form-grid auth-form" onSubmit={requestCode}>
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
            {error && <p className="form-error">{error}</p>}
            {info && <p className="form-info">{info}</p>}
            <button type="submit" className="btn primary auth-submit" disabled={submitting}>
              {submitting ? t('common.loading') : t('auth.sendResetCode')}
            </button>
          </form>
        ) : done ? (
          <div className="form-grid auth-form">
            <p className="form-info">{info}</p>
            <Link to="/login" className="btn primary auth-submit">
              {t('auth.login')}
            </Link>
          </div>
        ) : (
          <form className="form-grid auth-form" onSubmit={resetPassword}>
            <p className="muted">{t('auth.resetCodeHint', { email: email.trim() })}</p>
            <label>
              {t('auth.resetCode')}
              <input
                className="field"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
              />
            </label>
            <label>
              {t('auth.newPassword')}
              <input
                className="field"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </label>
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
            {error && <p className="form-error">{error}</p>}
            {info && <p className="form-info">{info}</p>}
            <button type="submit" className="btn primary auth-submit" disabled={submitting}>
              {submitting ? t('common.loading') : t('auth.saveNewPassword')}
            </button>
            <button
              type="button"
              className="btn ghost"
              disabled={submitting}
              onClick={async () => {
                setError('')
                setInfo('')
                setSubmitting(true)
                try {
                  await forgotPasswordRequest(email)
                  setInfo(t('auth.resetCodeSent'))
                  setCode('')
                } catch (err) {
                  setError(authErrorMessage(t, err))
                } finally {
                  setSubmitting(false)
                }
              }}
            >
              {t('auth.resendCode')}
            </button>
          </form>
        )}

        <p className="auth-switch muted">
          <Link to="/login">{t('auth.backToLogin')}</Link>
        </p>
      </motion.div>
    </div>
  )
}