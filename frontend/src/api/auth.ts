import type { AppState } from '../types'
import { api } from './client'

export type AuthUser = { id: string; email: string; displayName: string }

export async function registerRequest(name: string, email: string, password: string) {
  return api<{ token: string; user: AuthUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
}

export async function loginRequest(email: string, password: string) {
  return api<{ token: string; user: AuthUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export async function forgotPasswordRequest(email: string) {
  return api<{ ok: boolean }>('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export async function resetPasswordRequest(email: string, code: string, password: string) {
  return api<{ ok: boolean }>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email, code, password }),
  })
}

export async function fetchMe() {
  return api<{ user: AuthUser }>('/api/auth/me')
}

export async function fetchAppState() {
  const data = await api<{ state: AppState }>('/api/state')
  return data.state
}

export async function saveAppState(state: AppState) {
  return api<{ ok: boolean }>('/api/state', {
    method: 'PUT',
    body: JSON.stringify({ state }),
  })
}