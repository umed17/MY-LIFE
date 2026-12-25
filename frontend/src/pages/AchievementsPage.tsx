import { Lock, Unlock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '../components/ui/EmptyState'
import { GlassCard } from '../components/ui/GlassCard'
import { useApp } from '../store/AppContext'

const ACHIEVEMENT_IDS = [
  'firstGoal',
  'weekStreak',
  'habitMaster',
  'financePro',
  'journalWriter',
] as const

export function AchievementsPage() {
  const { t } = useTranslation()
  const { state } = useApp()
  const unlocked = new Set(state.gamification.unlockedAchievements)

  const anyUnlocked = ACHIEVEMENT_IDS.some((id) => unlocked.has(id))

  return (
    <div className="page">
      <h1>{t('achievements.title')}</h1>
      {!anyUnlocked && (
        <EmptyState title={t('achievements.empty')} description={t('gamification.yourRewards')} />
      )}
      <div className="cards-grid">
        {ACHIEVEMENT_IDS.map((id, i) => {
          const isUnlocked = unlocked.has(id)
          return (
            <GlassCard key={id} delay={i * 0.04} className={isUnlocked ? 'achievement unlocked' : 'achievement'}>
              <div className="card-head">
                <h3>{t(`achievements.items.${id}.title`)}</h3>
                {isUnlocked ? <Unlock size={18} /> : <Lock size={18} />}
              </div>
              <p>{t(`achievements.items.${id}.desc`)}</p>
              <span className="pill">{isUnlocked ? t('gamification.unlocked') : t('gamification.locked')}</span>
            </GlassCard>
          )
        })}
      </div>
    </div>
  )
}