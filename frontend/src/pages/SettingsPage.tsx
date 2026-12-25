import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from '../components/LanguageSwitcher'
import { GlassCard } from '../components/ui/GlassCard'
import { useApp } from '../store/AppContext'

export function SettingsPage() {
  const { t } = useTranslation()
  const { state, updateProfile, exportData } = useApp()
  const [profile, setProfile] = useState(state.profile)

  useEffect(() => {
    setProfile(state.profile)
  }, [state.profile])

  const saveProfile = () => updateProfile(profile)

  return (
    <div className="page">
      <h1>{t('settings.title')}</h1>

      <div className="grid-2">
        <GlassCard>
          <h2>{t('settings.profile')}</h2>
          <div className="form-grid">
            <label>
              {t('settings.displayName')}
              <input
                className="field"
                value={profile.displayName}
                onChange={(e) => setProfile((p) => ({ ...p, displayName: e.target.value }))}
              />
            </label>
            <label>
              {t('settings.email')}
              <input
                type="email"
                className="field"
                value={profile.email}
                onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
              />
            </label>
            <button type="button" className="btn primary" onClick={saveProfile}>
              {t('settings.saveChanges')}
            </button>
          </div>
        </GlassCard>

        <GlassCard>
          <h2>{t('settings.language')}</h2>
          <LanguageSwitcher />
        </GlassCard>

        <GlassCard>
          <h2>{t('settings.appearance')}</h2>
          <p className="muted">{t('settings.darkMode')}</p>
          <span className="pill active-pill">ON</span>
        </GlassCard>

        <GlassCard>
          <h2>{t('settings.notifications')}</h2>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={profile.notificationsEnabled}
              onChange={(e) =>
                setProfile((p) => ({ ...p, notificationsEnabled: e.target.checked }))
              }
            />
            {t('settings.notifications')}
          </label>
        </GlassCard>
      </div>

      <GlassCard>
        <h2>{t('settings.privacy')}</h2>
        <p className="muted">{t('settings.exportData')}</p>
        <button type="button" className="btn primary" onClick={exportData}>
          {t('settings.exportData')}
        </button>
      </GlassCard>
    </div>
  )
}