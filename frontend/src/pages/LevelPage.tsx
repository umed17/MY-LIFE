import { Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { GlassCard } from '../components/ui/GlassCard'
import { useApp } from '../store/AppContext'

const XP_PER_LEVEL = 500

export function LevelPage() {
  const { t } = useTranslation()
  const { state, levelTitleKey } = useApp()
  const { xp, level } = state.gamification
  const intoLevel = xp % XP_PER_LEVEL
  const progress = intoLevel / XP_PER_LEVEL
  const toNext = XP_PER_LEVEL - intoLevel

  return (
    <div className="page">
      <div className="page-hero">
        <h1>{t('nav.level')}</h1>
        <p>{t('gamification.experiencePoints')}</p>
      </div>

      <GlassCard className="level-card">
        <div className="level-ring-wrap">
          <motion.div
            className="level-ring"
            animate={{ rotate: 360 }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="level-core"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          >
            <Sparkles />
            <strong>{level}</strong>
            <span>{t(levelTitleKey(level))}</span>
          </motion.div>
        </div>

        <div className="level-stats">
          <p>
            {t('gamification.level')}: <strong>{level}</strong>
          </p>
          <p>
            {t('dashboard.totalXp')}: <strong>{xp}</strong>
          </p>
          <p>
            {t('gamification.xpToNext')}: <strong>{toNext}</strong>
          </p>
        </div>

        <div className="progress-track">
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progress * 100}%` }}
          />
        </div>
      </GlassCard>
    </div>
  )
}