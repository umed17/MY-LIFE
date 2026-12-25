import { db } from '../db.js'

export type PublicUser = {
  id: string
  email: string
  displayName: string
}

export function getPublicUser(userId: string): PublicUser | undefined {
  const row = db
    .prepare('SELECT id, email, display_name AS displayName FROM users WHERE id = ?')
    .get(userId) as PublicUser | undefined
  return row
}

export function syncDisplayNameFromProfile(userId: string, displayName: unknown) {
  if (typeof displayName !== 'string') return
  const trimmed = displayName.trim()
  if (trimmed.length < 2) return
  db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(trimmed, userId)
}