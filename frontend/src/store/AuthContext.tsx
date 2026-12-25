import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { fetchMe, loginRequest, type AuthUser } from '../api/auth'
import { ApiError, clearToken, setToken, getToken } from '../api/client'
import { isNetlifyStandalone } from '../lib/appMode'
import { loadState } from './storage'

function standaloneUser(): AuthUser {
  const profile = loadState().profile
  return {
    id: 'local',
    email: '',
    displayName: profile.displayName?.trim() || 'MY LIFE',
  }
}

interface AuthContextValue {
  user: AuthUser | null
  ready: boolean
  establishSession: (token: string, user: AuthUser) => void
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (isNetlifyStandalone) {
      setUser(standaloneUser())
      setReady(true)
      return
    }

    let cancelled = false
    ;(async () => {
      const token = getToken()
      if (!token) {
        if (!cancelled) setReady(true)
        return
      }
      try {
        const { user: me } = await fetchMe()
        if (!cancelled) setUser(me)
      } catch {
        clearToken()
      } finally {
        if (!cancelled) setReady(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const establishSession = useCallback((token: string, nextUser: AuthUser) => {
    setToken(token)
    setUser(nextUser)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    if (isNetlifyStandalone) {
      establishSession('local', standaloneUser())
      return
    }
    const { token, user: nextUser } = await loginRequest(email, password)
    establishSession(token, nextUser)
  }, [establishSession])

  const logout = useCallback(() => {
    if (isNetlifyStandalone) {
      window.location.href = '/'
      return
    }
    clearToken()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, ready, establishSession, login, logout }),
    [user, ready, establishSession, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export function authErrorMessage(t: (key: string) => string, err: unknown) {
  if (err instanceof ApiError) {
    const map: Record<string, string> = {
      EMAIL_EXISTS: 'auth.errors.emailExists',
      INVALID_CREDENTIALS: 'auth.errors.invalidCredentials',
      INVALID_EMAIL: 'auth.errors.invalidEmail',
      INVALID_NAME: 'auth.errors.invalidName',
      WEAK_PASSWORD: 'auth.errors.weakPassword',
      INVALID_CODE: 'auth.errors.invalidCode',
      EMAIL_SEND_FAILED: 'auth.errors.emailSendFailed',
      UNAUTHORIZED: 'auth.errors.sessionExpired',
    }
    const key = map[err.code]
    if (key) return t(key)
  }
  return t('auth.errors.generic')
}