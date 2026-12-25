import { ArrowRight, Flame, Target, Trophy, Zap } from 'lucide-react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { GlassCard } from '../components/ui/GlassCard'
import { useGreeting } from '../hooks/useGreeting'
import { formatDate, formatTime } from '../lib/format'
import { useApp } from '../store/AppContext'

const XP_PER_LEVEL = 500

export function DashboardPage() {
  const { t, i18n } = useTranslation()
  const greeting = useGreeting()
  const { state, setDailyFocus } = useApp()
  const lang = i18n.language === 'ru' ? 'ru' : 'tg'

  const today = new Date().toISOString().slice(0, 10)
  const todayTasks = state.tasks.filter((task) => task.date === today)
  const completedToday = todayTasks.filter((task) => task.completed).length
  const activeGoals = state.goals.filter((g) => g.status !== 'completed').length
  const streak = state.habits.reduce((max, h) => Math.max(max, h.currentStreak), 0)
  const xp = state.gamification.xp
  const levelProgress = (xp % XP_PER_LEVEL) / XP_PER_LEVEL

  const upcoming = state.tasks.filter((task) => !task.completed).slice(0, 5)

  const stats = [
    { label: t('dashboard.completedTasks'), value: String(completedToday), icon: Trophy },
    { label: t('dashboard.activeGoals'), value: String(activeGoals), icon: Target },
    { label: t('dashboard.currentStreak'), value: String(streak), icon: Flame },
    { label: t('dashboard.totalXp'), value: String(xp), icon: Zap },
  ]

  return (
    <div className="page dashboard-page">
      <section className="page-hero">
        <h1>{greeting}</h1>
        <p>{t('dashboard.title')}</p>
      </section>

      <div className="stats-grid">
        {stats.map(({ label, value, icon: Icon }, index) => (
          <GlassCard key={label} delay={index * 0.04} className="stat-card">
            <Icon className="stat-icon" size={20} />
            <div>
              <p className="stat-value">{value}</p>
              <p className="stat-label">{label}</p>
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="grid-2">
        <GlassCard>
          <div className="card-head">
            <h2>{t('dashboard.monthlyProgress')}</h2>
            <span>{Math.round(levelProgress * 100)}%</span>
          </div>
          <div className="progress-track">
            <motion.div
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${levelProgress * 100}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
          <p className="muted">{t('dashboard.yourProgress')}</p>
        </GlassCard>

        <GlassCard delay={0.05}>
          <h2>{t('dashboard.dailyFocus')}</h2>
          <input
            className="field"
            value={state.dailyFocus}
            placeholder={t('dashboard.focusPlaceholder')}
            onChange={(e) => setDailyFocus(e.target.value)}
          />
        </GlassCard>
      </div>

      <div className="grid-2">
        <GlassCard delay={0.1}>
          <div className="card-head">
            <h2>{t('dashboard.todayMissions')}</h2>
            <Link to="/planner" className="text-link">
              {t('dashboard.viewAll')}
              <ArrowRight size={14} />
            </Link>
          </div>
          <ul className="list">
            {todayTasks.length === 0 && <li className="muted">{t('planner.emptyTitle')}</li>}
            {todayTasks.map((task) => (
              <li key={task.id} className={task.completed ? 'done' : ''}>
                <span>{task.title}</span>
                <small>
                  {formatTime(`${task.date}T${task.startTime}`, lang)} –{' '}
                  {formatTime(`${task.date}T${task.endTime}`, lang)}
                </small>
              </li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard delay={0.15}>
          <h2>{t('dashboard.upcomingTasks')}</h2>
          <ul className="list">
            {upcoming.length === 0 && <li className="muted">{t('dashboard.noUpcoming')}</li>}
            {upcoming.map((task) => (
              <li key={task.id}>
                <span>{task.title}</span>
                <small>{formatDate(task.date, lang, { day: 'numeric', month: 'short' })}</small>
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>

      <GlassCard delay={0.2}>
        <h2>{t('dashboard.recentActivity')}</h2>
        <ul className="list">
          {state.activities.length === 0 && <li className="muted">{t('dashboard.noActivity')}</li>}
          {state.activities.slice(0, 8).map((item) => (
            <li key={item.id}>
              <span>
                {item.messageParams
                  ? t(item.messageKey, item.messageParams)
                  : t(item.messageKey)}
              </span>
              <small>
                {formatDate(item.date, lang, {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </small>
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  )
}