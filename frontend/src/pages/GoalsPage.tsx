import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '../components/ui/EmptyState'
import { GlassCard } from '../components/ui/GlassCard'
import { Modal } from '../components/ui/Modal'
import { formatDate } from '../lib/format'
import { useApp } from '../store/AppContext'
import type { Goal, GoalCategory, GoalPriority } from '../types'

const categories: GoalCategory[] = ['health', 'career', 'finance', 'education', 'personal', 'other']
const priorities: GoalPriority[] = ['low', 'medium', 'high']

const emptyForm = {
  title: '',
  description: '',
  category: 'personal' as GoalCategory,
  priority: 'medium' as GoalPriority,
  startDate: new Date().toISOString().slice(0, 10),
  deadline: '',
  progress: 0,
  milestones: '' as string,
}

export function GoalsPage() {
  const { t, i18n } = useTranslation()
  const { state, addGoal, updateGoal, deleteGoal } = useApp()
  const lang = i18n.language === 'ru' ? 'ru' : 'tg'

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Goal | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const statusLabel = (status: Goal['status']) => {
    const map = {
      completed: 'goals.completed',
      in_progress: 'goals.inProgress',
      not_started: 'goals.notStarted',
      overdue: 'goals.overdue',
    } as const
    return t(map[status])
  }

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setError('')
    setOpen(true)
  }

  const openEdit = (goal: Goal) => {
    setEditing(goal)
    setForm({
      title: goal.title,
      description: goal.description,
      category: goal.category,
      priority: goal.priority,
      startDate: goal.startDate,
      deadline: goal.deadline,
      progress: goal.progress,
      milestones: goal.milestones.join(', '),
    })
    setError('')
    setOpen(true)
  }

  const submit = () => {
    if (!form.title.trim()) {
      setError(t('validation.required'))
      return
    }
    const payload = {
      title: form.title.trim(),
      description: form.description,
      category: form.category,
      priority: form.priority,
      startDate: form.startDate,
      deadline: form.deadline,
      progress: Number(form.progress),
      milestones: form.milestones
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean),
    }
    if (editing) updateGoal(editing.id, payload)
    else addGoal(payload)
    setOpen(false)
  }

  return (
    <div className="page">
      <div className="page-top">
        <h1>{t('goals.title')}</h1>
        <button type="button" className="btn primary" onClick={openCreate}>
          <Plus size={16} />
          {t('goals.create')}
        </button>
      </div>

      {state.goals.length === 0 ? (
        <EmptyState
          title={t('goals.emptyTitle')}
          description={t('goals.emptyDesc')}
          action={
            <button type="button" className="btn primary" onClick={openCreate}>
              {t('goals.create')}
            </button>
          }
        />
      ) : (
        <div className="cards-grid">
          {state.goals.map((goal, i) => (
            <GlassCard key={goal.id} delay={i * 0.04}>
              <div className="card-head">
                <h3>{goal.title}</h3>
                <span className={`pill status-${goal.status}`}>{statusLabel(goal.status)}</span>
              </div>
              <p className="muted">{goal.description || '—'}</p>
              <div className="meta-row">
                <span>{t(`goals.categories.${goal.category}`)}</span>
                <span>{t(`goals.priorities.${goal.priority}`)}</span>
              </div>
              <div className="progress-track small">
                <div className="progress-fill static" style={{ width: `${goal.progress}%` }} />
              </div>
              <p className="muted">
                {t('goals.deadline')}:{' '}
                {goal.deadline ? formatDate(goal.deadline, lang) : '—'}
              </p>
              <div className="row-actions">
                <button type="button" className="btn ghost" onClick={() => openEdit(goal)}>
                  <Pencil size={14} />
                  {t('common.edit')}
                </button>
                <button
                  type="button"
                  className="btn ghost danger"
                  onClick={() => {
                    if (window.confirm(t('goals.deleteConfirm'))) deleteGoal(goal.id)
                  }}
                >
                  <Trash2 size={14} />
                  {t('common.delete')}
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <Modal open={open} title={editing ? t('goals.edit') : t('goals.create')} onClose={() => setOpen(false)}>
        <div className="form-grid">
          <label>
            {t('goals.goalTitle')}
            <input
              className="field"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </label>
          <label>
            {t('goals.description')}
            <textarea
              className="field"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </label>
          <label>
            {t('goals.category')}
            <select
              className="field"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as GoalCategory }))}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {t(`goals.categories.${c}`)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('goals.priority')}
            <select
              className="field"
              value={form.priority}
              onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as GoalPriority }))}
            >
              {priorities.map((p) => (
                <option key={p} value={p}>
                  {t(`goals.priorities.${p}`)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('goals.startDate')}
            <input
              type="date"
              className="field"
              value={form.startDate}
              onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
            />
          </label>
          <label>
            {t('goals.deadline')}
            <input
              type="date"
              className="field"
              value={form.deadline}
              onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
            />
          </label>
          <label>
            {t('goals.progress')} (%)
            <input
              type="number"
              min={0}
              max={100}
              className="field"
              value={form.progress}
              onChange={(e) => setForm((f) => ({ ...f, progress: Number(e.target.value) }))}
            />
          </label>
          <label>
            {t('goals.milestones')} ({t('common.optional')})
            <input
              className="field"
              value={form.milestones}
              placeholder="A, B, C"
              onChange={(e) => setForm((f) => ({ ...f, milestones: e.target.value }))}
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