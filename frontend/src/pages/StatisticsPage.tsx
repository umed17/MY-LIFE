import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { GlassCard } from '../components/ui/GlassCard'
import { formatDate } from '../lib/format'
import { useApp } from '../store/AppContext'

export function StatisticsPage() {
  const { t, i18n } = useTranslation()
  const { state } = useApp()
  const lang = i18n.language === 'ru' ? 'ru' : 'tg'

  const tasksCompleted = state.tasks.filter((task) => task.completed).length
  const goalsCompleted = state.goals.filter((goal) => goal.status === 'completed').length
  const habitRate =
    state.habits.length === 0
      ? 0
      : Math.round(
          (state.habits.reduce((sum, h) => sum + h.completedDates.length, 0) /
            (state.habits.length * 7)) *
            100,
        )

  const weeklyData = useMemo(() => {
    const map = new Map<string, number>()
    state.tasks.forEach((task) => {
      if (!task.completed) return
      map.set(task.date, (map.get(task.date) ?? 0) + 1)
    })
    state.activities.forEach((item) => {
      const day = item.date.slice(0, 10)
      map.set(day, (map.get(day) ?? 0) + 1)
    })
    return [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-7)
      .map(([day, value]) => ({
        day,
        label: formatDate(day, lang, { weekday: 'short', day: 'numeric' }),
        value,
      }))
  }, [lang, state.activities, state.tasks])

  return (
    <div className="page">
      <h1>{t('statistics.title')}</h1>

      <div className="stats-grid">
        <GlassCard className="stat-card">
          <p className="stat-label">{t('statistics.tasksCompleted')}</p>
          <p className="stat-value">{tasksCompleted}</p>
        </GlassCard>
        <GlassCard className="stat-card">
          <p className="stat-label">{t('statistics.goalsCompleted')}</p>
          <p className="stat-value">{goalsCompleted}</p>
        </GlassCard>
        <GlassCard className="stat-card">
          <p className="stat-label">{t('statistics.habitRate')}</p>
          <p className="stat-value">{Math.min(100, habitRate)}%</p>
        </GlassCard>
        <GlassCard className="stat-card">
          <p className="stat-label">{t('statistics.productivity')}</p>
          <p className="stat-value">{state.gamification.xp}</p>
        </GlassCard>
      </div>

      <GlassCard>
        <h2>{t('statistics.weeklyActivity')}</h2>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a3e635" stopOpacity={0.65} />
                  <stop offset="100%" stopColor="#a3e635" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(163,230,53,0.12)" />
              <XAxis dataKey="label" stroke="#9ca3af" />
              <YAxis allowDecimals={false} stroke="#9ca3af" />
              <Tooltip />
              <Area type="monotone" dataKey="value" stroke="#84cc16" fill="url(#activityFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  )
}