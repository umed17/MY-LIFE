import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AppLayout } from './components/layout/AppLayout'
import { AchievementsPage } from './pages/AchievementsPage'
import { AuthPage } from './pages/AuthPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { DashboardPage } from './pages/DashboardPage'
import { FinancePage } from './pages/FinancePage'
import { GoalsPage } from './pages/GoalsPage'
import { HabitsPage } from './pages/HabitsPage'
import { JournalPage } from './pages/JournalPage'
import { LevelPage } from './pages/LevelPage'
import { PlannerPage } from './pages/PlannerPage'
import { SettingsPage } from './pages/SettingsPage'
import { StatisticsPage } from './pages/StatisticsPage'
import { VisionPage } from './pages/VisionPage'
import { isNetlifyStandalone } from './lib/appMode'
import { AppProvider } from './store/AppContext'
import { AuthProvider } from './store/AuthContext'

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/login"
              element={isNetlifyStandalone ? <Navigate to="/" replace /> : <AuthPage mode="login" />}
            />
            <Route
              path="/register"
              element={
                isNetlifyStandalone ? <Navigate to="/" replace /> : <AuthPage mode="register" />
              }
            />
            <Route
              path="/forgot-password"
              element={
                isNetlifyStandalone ? <Navigate to="/" replace /> : <ForgotPasswordPage />
              }
            />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="goals" element={<GoalsPage />} />
                <Route path="planner" element={<PlannerPage />} />
                <Route path="habits" element={<HabitsPage />} />
                <Route path="level" element={<LevelPage />} />
                <Route path="achievements" element={<AchievementsPage />} />
                <Route path="finance" element={<FinancePage />} />
                <Route path="journal" element={<JournalPage />} />
                <Route path="vision" element={<VisionPage />} />
                <Route path="statistics" element={<StatisticsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  )
}