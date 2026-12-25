import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '../components/ui/EmptyState'
import { GlassCard } from '../components/ui/GlassCard'
import { Modal } from '../components/ui/Modal'
import { formatDate } from '../lib/format'
import { useApp } from '../store/AppContext'
import type { Mood } from '../types'

const moods: Mood[] = ['great', 'good', 'okay', 'low', 'bad']

export function JournalPage() {
  const { t, i18n } = useTranslation()
  const { state, addJournalEntry } = useApp()
  const lang = i18n.language === 'ru' ? 'ru' : 'tg'

  const [open, setOpen] = useState(false)
  const [content, setContent] = useState('')
  const [mood, setMood] = useState<Mood>('good')
  const [tags, setTags] = useState('')
  const [error, setError] = useState('')

  const submit = () => {
    if (!content.trim()) {
      setError(t('validation.required'))
      return
    }
    addJournalEntry({
      content: content.trim(),
      mood,
      tags: tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    })
    setContent('')
    setTags('')
    setOpen(false)
    setError('')
  }

  return (
    <div className="page">
      <div className="page-top">
        <h1>{t('journal.title')}</h1>
        <button type="button" className="btn primary" onClick={() => setOpen(true)}>
          <Plus size={16} />
          {t('journal.newEntry')}
        </button>
      </div>

      {state.journal.length === 0 ? (
        <EmptyState title={t('journal.emptyTitle')} description={t('journal.emptyDesc')} />
      ) : (
        <div className="cards-grid">
          {state.journal.map((entry, i) => (
            <GlassCard key={entry.id} delay={i * 0.03}>
              <div className="card-head">
                <span className="pill">{t(`journal.moods.${entry.mood}`)}</span>
                <small>{formatDate(entry.date, lang, { day: 'numeric', month: 'long', year: 'numeric' })}</small>
              </div>
              <p>{entry.content}</p>
              {entry.tags.length > 0 && (
                <p className="muted">
                  {t('journal.tags')}: {entry.tags.join(', ')}
                </p>
              )}
            </GlassCard>
          ))}
        </div>
      )}

      <Modal open={open} title={t('journal.newEntry')} onClose={() => setOpen(false)}>
        <div className="form-grid">
          <label>
            {t('journal.writeThoughts')}
            <textarea className="field" rows={5} value={content} onChange={(e) => setContent(e.target.value)} />
          </label>
          <label>
            {t('journal.mood')}
            <select className="field" value={mood} onChange={(e) => setMood(e.target.value as Mood)}>
              {moods.map((m) => (
                <option key={m} value={m}>
                  {t(`journal.moods.${m}`)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('journal.tags')} ({t('common.optional')})
            <input className="field" value={tags} onChange={(e) => setTags(e.target.value)} />
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="form-actions">
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>
              {t('common.cancel')}
            </button>
            <button type="button" className="btn primary" onClick={submit}>
              {t('journal.saveEntry')}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}