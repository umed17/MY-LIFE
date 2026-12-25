import { randomInt, randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { db } from '../db.js'
import { sendPasswordResetCode } from '../lib/mail.js'
import { getPublicUser } from '../lib/user.js'
import { requireAuth, signToken } from '../middleware/auth.js'

const RESET_CODE_TTL_MS = 15 * 60 * 1000

const router = Router()

const defaultAppState = {
  profile: { displayName: '', email: '', notificationsEnabled: true },
  goals: [],
  tasks: [],
  habits: [],
  transactions: [],
  finance: {
    rates: { tjsPerUsd: 10.95, tjsPerRub: 0.115 },
    savingsUsd: { savings: 0, future: 0, daughters: 0 },
  },
  journal: [],
  visions: [],
  gamification: { xp: 120, level: 1, unlockedAchievements: [] as string[] },
  dailyFocus: '',
  activities: [] as unknown[],
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

router.post('/register', (req, res) => {
  const displayName = String(req.body?.name ?? req.body?.displayName ?? '').trim()
  const email = normalizeEmail(String(req.body?.email ?? ''))
  const password = String(req.body?.password ?? '')

  if (displayName.length < 2) {
    res.status(400).json({ error: 'INVALID_NAME' })
    return
  }

  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'INVALID_EMAIL' })
    return
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'WEAK_PASSWORD' })
    return
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
  if (existing) {
    res.status(409).json({ error: 'EMAIL_EXISTS' })
    return
  }

  const id = randomUUID()
  const password_hash = bcrypt.hashSync(password, 12)
  const created_at = new Date().toISOString()

  db.prepare(
    'INSERT INTO users (id, email, password_hash, display_name, created_at) VALUES (?, ?, ?, ?, ?)',
  ).run(id, email, password_hash, displayName, created_at)

  const state = {
    ...defaultAppState,
    profile: { ...defaultAppState.profile, email, displayName },
  }
  const now = new Date().toISOString()
  db.prepare('INSERT INTO app_states (user_id, data, updated_at) VALUES (?, ?, ?)').run(
    id,
    JSON.stringify(state),
    now,
  )

  const token = signToken({ id, email })
  res.status(201).json({ token, user: { id, email, displayName } })
})

router.post('/login', (req, res) => {
  const email = normalizeEmail(String(req.body?.email ?? ''))
  const password = String(req.body?.password ?? '')

  const row = db
    .prepare(
      'SELECT id, email, password_hash, display_name AS displayName FROM users WHERE email = ?',
    )
    .get(email) as
    | { id: string; email: string; password_hash: string; displayName: string }
    | undefined

  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    res.status(401).json({ error: 'INVALID_CREDENTIALS' })
    return
  }

  const token = signToken({ id: row.id, email: row.email })
  res.json({
    token,
    user: { id: row.id, email: row.email, displayName: row.displayName || '' },
  })
})

router.get('/me', requireAuth, (req, res) => {
  const user = getPublicUser(req.user!.id)
  if (!user) {
    res.status(404).json({ error: 'USER_NOT_FOUND' })
    return
  }
  res.json({ user })
})

router.post('/forgot-password', async (req, res) => {
  const email = normalizeEmail(String(req.body?.email ?? ''))
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'INVALID_EMAIL' })
    return
  }

  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: string } | undefined
  if (user) {
    const code = String(randomInt(100_000, 1_000_000))
    const code_hash = bcrypt.hashSync(code, 10)
    const now = new Date()
    const expires_at = new Date(now.getTime() + RESET_CODE_TTL_MS).toISOString()
    const created_at = now.toISOString()

    db.prepare('DELETE FROM password_reset_codes WHERE email = ?').run(email)
    db.prepare(
      'INSERT INTO password_reset_codes (id, email, code_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)',
    ).run(randomUUID(), email, code_hash, expires_at, created_at)

    try {
      await sendPasswordResetCode(email, code)
    } catch (err) {
      console.error('[MY LIFE] Failed to send reset email:', err)
      res.status(503).json({ error: 'EMAIL_SEND_FAILED' })
      return
    }
  }

  res.json({ ok: true })
})

router.post('/reset-password', (req, res) => {
  const email = normalizeEmail(String(req.body?.email ?? ''))
  const code = String(req.body?.code ?? '').replace(/\s/g, '')
  const password = String(req.body?.password ?? '')

  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'INVALID_EMAIL' })
    return
  }
  if (!/^\d{6}$/.test(code)) {
    res.status(400).json({ error: 'INVALID_CODE' })
    return
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'WEAK_PASSWORD' })
    return
  }

  const row = db
    .prepare(
      `SELECT id, code_hash, expires_at FROM password_reset_codes
       WHERE email = ? ORDER BY created_at DESC LIMIT 1`,
    )
    .get(email) as { id: string; code_hash: string; expires_at: string } | undefined

  if (!row || new Date(row.expires_at).getTime() < Date.now()) {
    res.status(400).json({ error: 'INVALID_CODE' })
    return
  }
  if (!bcrypt.compareSync(code, row.code_hash)) {
    res.status(400).json({ error: 'INVALID_CODE' })
    return
  }

  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: string } | undefined
  if (!user) {
    res.status(400).json({ error: 'INVALID_CODE' })
    return
  }

  const password_hash = bcrypt.hashSync(password, 12)
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(password_hash, user.id)
  db.prepare('DELETE FROM password_reset_codes WHERE email = ?').run(email)

  res.json({ ok: true })
})

export default router