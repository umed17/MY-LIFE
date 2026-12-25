import {
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  Eye,
  Goal,
  LayoutDashboard,
  Menu,
  Repeat,
  Settings,
  Sparkles,
  Wallet,
  X,
  LogOut,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from '../LanguageSwitcher'
import { ToastStack } from '../ToastStack'
import { useAuth } from '../../store/AuthContext'
import { isNetlifyStandalone } from '../../lib/appMode'
import { useApp } from '../../store/AppContext'
import { STORAGE_KEY } from '../../store/storage'

const navItems = [
  { to: '/', icon: LayoutDashboard, key: 'nav.dashboard' },
  { to: '/goals', icon: Goal, key: 'nav.goals' },
  { to: '/planner', icon: CalendarDays, key: 'nav.planner' },
  { to: '/habits', icon: Repeat, key: 'nav.habits' },
  { to: '/level', icon: Sparkles, key: 'nav.level' },
  { to: '/achievements', icon: Award, key: 'nav.achievements' },
  { to: '/finance', icon: Wallet, key: 'nav.finance' },
  { to: '/journal', icon: BookOpen, key: 'nav.journal' },
  { to: '/vision', icon: Eye, key: 'nav.vision' },
  { to: '/statistics', icon: BarChart3, key: 'nav.statistics' },
  { to: '/settings', icon: Settings, key: 'nav.settings' },
] as const

export function AppLayout() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const { state } = useApp()
  const navigate = useNavigate()
  const displayName =
    user?.displayName?.trim() || state.profile.displayName?.trim() || ''
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    if (isNetlifyStandalone) {
      logout()
      return
    }
    logout()
    localStorage.removeItem(STORAGE_KEY)
    navigate('/login', { replace: true })
  }

  const nav = (
    <nav className="sidebar-nav">
      {navItems.map(({ to, icon: Icon, key }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          onClick={() => setMobileOpen(false)}
        >
          <Icon size={18} strokeWidth={2} />
          <span>{t(key)}</span>
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-glow" />
          <span>{t('brand')}</span>
        </div>
        <div className="sidebar-body">{nav}</div>
        <div className="sidebar-footer">
          <button
            type="button"
            className="nav-link sidebar-logout"
            onClick={() => {
              setMobileOpen(false)
              handleLogout()
            }}
          >
            <LogOut size={18} strokeWidth={2} />
            <span>{t('auth.logout')}</span>
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label={t('nav.closeMenu')}
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="main-column">
        <header className="app-header">
          <div className="header-left">
            <button
              type="button"
              className="icon-btn mobile-only"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.menu')}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <motion.div
              className="header-title-wrap"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <p className="header-sub">
                {displayName
                  ? t('dashboard.welcomeUser', { name: displayName })
                  : t('dashboard.welcome')}
              </p>
            </motion.div>
          </div>
          <motion.div className="header-actions" layout>
            <LanguageSwitcher />
          </motion.div>
        </header>

        <main className="app-main">
          <Outlet />
        </main>
      </div>

      <ToastStack />
    </div>
  )
}