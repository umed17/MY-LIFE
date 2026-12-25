import { Router } from 'express'
import { db } from '../db.js'
import { syncDisplayNameFromProfile } from '../lib/user.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, (req, res) => {
  const row = db
    .prepare('SELECT data FROM app_states WHERE user_id = ?')
    .get(req.user!.id) as { data: string } | undefined

  if (!row) {
    res.status(404).json({ error: 'STATE_NOT_FOUND' })
    return
  }

  res.json({ state: JSON.parse(row.data) })
})

router.put('/', requireAuth, (req, res) => {
  const state = req.body?.state
  if (!state || typeof state !== 'object') {
    res.status(400).json({ error: 'INVALID_STATE' })
    return
  }

  const now = new Date().toISOString()
  const userId = req.user!.id

  const result = db
    .prepare('UPDATE app_states SET data = ?, updated_at = ? WHERE user_id = ?')
    .run(JSON.stringify(state), now, userId)

  if (result.changes === 0) {
    db.prepare('INSERT INTO app_states (user_id, data, updated_at) VALUES (?, ?, ?)').run(
      userId,
      JSON.stringify(state),
      now,
    )
  }

  syncDisplayNameFromProfile(userId, (state as { profile?: { displayName?: string } }).profile?.displayName)

  res.json({ ok: true, updatedAt: now })
})

export default router