import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '../components/ui/EmptyState'
import { GlassCard } from '../components/ui/GlassCard'
import { Modal } from '../components/ui/Modal'
import { useApp } from '../store/AppContext'
import type { HabitFrequency } from '../types'

export function HabitsPage() {
  const { t } = useTranslation()
  const { state, addHabit, markHabitToday } = useApp()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [frequency, setFrequency] = useState<HabitFrequency>('daily')
  const [error, setError] = useState('')

  const daily = state.habits.filter((h) => h.frequency === 'daily')
  const weekly = state.habits.filter((h) => h.frequency === 'weekly')

  const submit = () => {
    if (!title.trim()) {
      setError(t('validation.required'))
      return
    }
    addHabit({ title: title.trim(), frequency })
    setTitle('')
    setOpen(false)
    setError('')
  }

  const section = (items: typeof state.habits, heading: string) => (
    <section>
      <h2>{heading}</h2>
      <div className="cards-grid">
        {items.map((habit, i) => {
          const rate =
            habit.completedDates.length === 0
              ? 0
              : Math.min(100, Math.round((habit.currentStreak / Math.max(habit.bestStreak, 1)) * 100))
          return (
            <GlassCard key={habit.id} delay={i * 0.03}>
              <h3>{habit.title}</h3>
              <div className="meta-row">
                <span>
                  {t('habits.currentStreak')}: {habit.currentStreak}
                </span>
                <span>
                  {t('habits.bestStreak')}: {habit.bestStreak}
                </span>
              </div>
              <p className="muted">
                {t('habits.completionRate')}: {rate}%
              </p>
              <button type="button" className="btn primary" onClick={() => markHabitToday(habit.id)}>
                {t('habits.markToday')}
              </button>
            </GlassCard>
          )
        })}
      </div>
    </section>
  )

  return (
    <div className="page">
      <div className="page-top">
        <h1>{t('habits.title')}</h1>
        <button type="button" className="btn primary" onClick={() => setOpen(true)}>
          <Plus size={16} />
          {t('habits.create')}
        </button>
      </div>

      {state.habits.length === 0 ? (
        <EmptyState
          title={t('habits.emptyTitle')}
          description={t('habits.emptyDesc')}
          action={
            <button type="button" className="btn primary" onClick={() => setOpen(true)}>
              {t('habits.create')}
            </button>
          }
        />
      ) : (
        <div className="stack-lg">
          {daily.length > 0 && section(daily, t('habits.daily'))}
          {weekly.length > 0 && section(weekly, t('habits.weekly'))}
        </div>
      )}

      <Modal open={open} title={t('habits.create')} onClose={() => setOpen(false)}>
        <div className="form-grid">
          <label>
            {t('planner.taskTitle')}
            <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label>
            {t('common.status')}
            <select
              className="field"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as HabitFrequency)}
            >
              <option value="daily">{t('habits.daily')}</option>
              <option value="weekly">{t('habits.weekly')}</option>
            </select>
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