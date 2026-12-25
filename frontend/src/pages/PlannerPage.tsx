import { Calendar, Check, Plus } from 'lucide-react'
import { useState, type Dispatch, type SetStateAction } from 'react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '../components/ui/EmptyState'
import { GlassCard } from '../components/ui/GlassCard'
import { Modal } from '../components/ui/Modal'
import { formatDate, formatTime } from '../lib/format'
import { useApp } from '../store/AppContext'
import type { TaskDifficulty } from '../types'

const today = () => new Date().toISOString().slice(0, 10)

export function PlannerPage() {
  const { t, i18n } = useTranslation()
  const { state, addTask, toggleTask } = useApp()
  const lang = i18n.language === 'ru' ? 'ru' : 'tg'

  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: today(),
    startTime: '09:00',
    endTime: '10:00',
    difficulty: 'medium' as TaskDifficulty,
    highPriority: false,
  })

  const tasks = state.tasks
    .filter((task) => task.date >= today())
    .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))

  const submit = () => {
    if (!form.title.trim()) {
      setError(t('validation.required'))
      return
    }
    if (form.endTime <= form.startTime) {
      setError(t('validation.endAfterStart'))
      return
    }
    addTask(form)
    setOpen(false)
    setForm({ ...form, title: '', description: '' })
    setError('')
  }

  return (
    <div className="page">
      <div className="page-top">
        <div>
          <h1>{t('planner.title')}</h1>
          <p className="muted">
            <Calendar size={14} /> {t('planner.today')}: {formatDate(today(), lang, { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <button type="button" className="btn primary" onClick={() => setOpen(true)}>
          <Plus size={16} />
          {t('planner.addTask')}
        </button>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          title={t('planner.emptyTitle')}
          description={t('planner.emptyDesc')}
          action={
            <button type="button" className="btn primary" onClick={() => setOpen(true)}>
              {t('planner.addTask')}
            </button>
          }
        />
      ) : (
        <div className="cards-grid">
          {tasks.map((task, i) => (
            <GlassCard key={task.id} delay={i * 0.03}>
              <div className="card-head">
                <h3 className={task.completed ? 'done' : ''}>{task.title}</h3>
                {task.highPriority && <span className="pill warn">{t('planner.highPriority')}</span>}
              </div>
              <p className="muted">{task.description || '—'}</p>
              <div className="meta-row">
                <span>{formatDate(task.date, lang)}</span>
                <span>
                  {formatTime(`${task.date}T${task.startTime}`, lang)} –{' '}
                  {formatTime(`${task.date}T${task.endTime}`, lang)}
                </span>
              </div>
              <div className="meta-row">
                <span>{t(`planner.${task.difficulty}`)}</span>
                <span>{task.completed ? t('goals.completed') : t('goals.inProgress')}</span>
              </div>
              <button
                type="button"
                className="btn primary"
                onClick={() => toggleTask(task.id)}
                disabled={task.completed}
              >
                <Check size={14} />
                {t('planner.markCompleted')}
              </button>
            </GlassCard>
          ))}
        </div>
      )}

      <Modal open={open} title={t('planner.addTask')} onClose={() => setOpen(false)}>
        <ResourceForm
          t={t}
          form={form}
          setForm={setForm}
          error={error}
          onCancel={() => setOpen(false)}
          onSubmit={submit}
        />
      </Modal>
    </div>
  )
}

function ResourceForm({
  t,
  form,
  setForm,
  error,
  onCancel,
  onSubmit,
}: {
  t: (key: string) => string
  form: {
    title: string
    description: string
    date: string
    startTime: string
    endTime: string
    difficulty: TaskDifficulty
    highPriority: boolean
  }
  setForm: Dispatch<SetStateAction<typeof form>>
  error: string
  onCancel: () => void
  onSubmit: () => void
}) {
  return (
    <div className="form-grid">
      <label>
        {t('planner.taskTitle')}
        <input className="field" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
      </label>
      <label>
        {t('planner.taskDescription')}
        <textarea className="field" rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
      </label>
      <label>
        {t('common.date')}
        <input type="date" className="field" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
      </label>
      <label>
        {t('planner.startTime')}
        <input type="time" className="field" value={form.startTime} onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))} />
      </label>
      <label>
        {t('planner.endTime')}
        <input type="time" className="field" value={form.endTime} onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))} />
      </label>
      <label>
        {t('planner.difficulty')}
        <select className="field" value={form.difficulty} onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value as TaskDifficulty }))}>
          <option value="easy">{t('planner.easy')}</option>
          <option value="medium">{t('planner.medium')}</option>
          <option value="hard">{t('planner.hard')}</option>
        </select>
      </label>
      <label className="checkbox-row">
        <input type="checkbox" checked={form.highPriority} onChange={(e) => setForm((f) => ({ ...f, highPriority: e.target.checked }))} />
        {t('planner.highPriority')}
      </label>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onCancel}>
          {t('common.cancel')}
        </button>
        <button type="button" className="btn primary" onClick={onSubmit}>
          {t('common.save')}
        </button>
      </div>
    </div>
  )
}