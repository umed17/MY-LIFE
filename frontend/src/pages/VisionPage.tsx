import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '../components/ui/EmptyState'
import { GlassCard } from '../components/ui/GlassCard'
import { Modal } from '../components/ui/Modal'
import { formatDate } from '../lib/format'
import { useApp } from '../store/AppContext'

export function VisionPage() {
  const { t, i18n } = useTranslation()
  const { state, addVision } = useApp()
  const lang = i18n.language === 'ru' ? 'ru' : 'tg'

  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [targetDate, setTargetDate] = useState('')
  const [error, setError] = useState('')

  const submit = () => {
    if (!title.trim()) {
      setError(t('validation.required'))
      return
    }
    addVision({ title: title.trim(), description, targetDate })
    setTitle('')
    setDescription('')
    setTargetDate('')
    setOpen(false)
    setError('')
  }

  return (
    <div className="page">
      <section className="page-hero vision-hero">
        <h1>{t('vision.yourFuture')}</h1>
        <p>{t('vision.myDreams')}</p>
      </section>

      <div className="page-top">
        <h2>{t('vision.longTerm')}</h2>
        <button type="button" className="btn primary" onClick={() => setOpen(true)}>
          <Plus size={16} />
          {t('vision.add')}
        </button>
      </div>

      {state.visions.length === 0 ? (
        <EmptyState title={t('vision.emptyTitle')} description={t('vision.emptyDesc')} />
      ) : (
        <div className="cards-grid">
          {state.visions.map((vision, i) => (
            <GlassCard key={vision.id} delay={i * 0.04}>
              <h3>{vision.title}</h3>
              <p>{vision.description || '—'}</p>
              <p className="muted">
                {t('vision.targetDate')}:{' '}
                {vision.targetDate ? formatDate(vision.targetDate, lang) : '—'}
              </p>
            </GlassCard>
          ))}
        </div>
      )}

      <Modal open={open} title={t('vision.add')} onClose={() => setOpen(false)}>
        <div className="form-grid">
          <label>
            {t('goals.goalTitle')}
            <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label>
            {t('goals.description')}
            <textarea
              className="field"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <label>
            {t('vision.targetDate')}
            <input
              type="date"
              className="field"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="form-actions">
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>
              {t('common.cancel')}
            </button>
            <button type="button" className="btn primary" onClick={submit}>
              {t('common.save')}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}