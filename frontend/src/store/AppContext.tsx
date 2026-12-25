import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { fetchAppState, saveAppState } from '../api/auth'
import type {
  ActivityItem,
  AppState,
  GamificationState,
  Goal,
  Habit,
  JournalEntry,
  PlannerTask,
  MoneyCurrency,
  SavingsPotId,
  Transaction,
  VisionItem,
} from '../types'
import { isNetlifyStandalone } from '../lib/appMode'
import { defaultState, loadState, mergeAppState, saveState } from './storage'
import { useAuth } from './AuthContext'

const XP_PER_LEVEL = 500
const LEVEL_TITLES = [
  'beginner',
  'starter',
  'explorer',
  'achiever',
  'challenger',
  'professional',
  'expert',
  'master',
  'elite',
  'legend',
] as const

function uid() {
  return crypto.randomUUID()
}

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function computeLevel(xp: number) {
  return Math.max(1, Math.floor(xp / XP_PER_LEVEL) + 1)
}

interface Toast {
  id: string
  message: string
}

interface AppContextValue {
  state: AppState
  toasts: Toast[]
  dismissToast: (id: string) => void
  addXp: (amount: number) => void
  setDailyFocus: (focus: string) => void
  updateProfile: (patch: Partial<AppState['profile']>) => void
  addGoal: (goal: Omit<Goal, 'id' | 'status'>) => void
  updateGoal: (id: string, patch: Partial<Goal>) => void
  deleteGoal: (id: string) => void
  addTask: (task: Omit<PlannerTask, 'id' | 'completed'>) => void
  toggleTask: (id: string) => void
  addHabit: (habit: Pick<Habit, 'title' | 'frequency'>) => void
  markHabitToday: (id: string) => void
  addTransaction: (
    tx: Omit<Transaction, 'id'>,
    options?: {
      currency?: MoneyCurrency
      savingsUsd?: Partial<Record<SavingsPotId, number>>
    },
  ) => void
  deleteTransaction: (id: string) => void
  updateFinanceRates: (rates: Partial<AppState['finance']['rates']>) => void
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'date'>) => void
  addVision: (vision: Omit<VisionItem, 'id'>) => void
  exportData: () => void
  levelTitleKey: (level: number) => string
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { user, ready } = useAuth()
  const [state, setState] = useState<AppState>(() => defaultState)
  const [toasts, setToasts] = useState<Toast[]>([])
  const syncTimer = useRef<number | null>(null)
  const userIdRef = useRef<string | null>(null)

  const scheduleSync = useCallback((next: AppState) => {
    if (isNetlifyStandalone || !user) return
    if (syncTimer.current) window.clearTimeout(syncTimer.current)
    syncTimer.current = window.setTimeout(() => {
      saveAppState(next).catch(() => {
        /* offline / retry on next change */
      })
    }, 700)
  }, [user])

  useEffect(() => {
    if (!ready) return

    if (isNetlifyStandalone) {
      if (userIdRef.current === 'local') return
      userIdRef.current = 'local'
      setState(loadState())
      return
    }

    if (!user) {
      userIdRef.current = null
      setState({ ...defaultState, profile: { ...defaultState.profile } })
      return
    }

    if (userIdRef.current === user.id) return
    userIdRef.current = user.id

    let cancelled = false
    ;(async () => {
      try {
        const remote = await fetchAppState()
        if (!cancelled) {
          const merged = mergeAppState(remote)
          setState(merged)
          saveState(merged)
        }
      } catch {
        if (!cancelled) setState(loadState())
      }
    })()

    return () => {
      cancelled = true
    }
  }, [ready, user])

  useEffect(() => {
    return () => {
      if (syncTimer.current) window.clearTimeout(syncTimer.current)
    }
  }, [])

  const pushToast = useCallback((message: string) => {
    const id = uid()
    setToasts((prev) => [...prev, { id, message }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id))
    }, 3200)
  }, [])

  const persist = useCallback(
    (updater: (prev: AppState) => AppState) => {
      setState((prev) => {
        const next = updater(prev)
        if (user) {
          saveState(next)
          scheduleSync(next)
        } else {
          saveState(next)
        }
        return next
      })
    },
    [scheduleSync, user],
  )

  const pushActivity = useCallback(
    (item: Omit<ActivityItem, 'id' | 'date'>) => {
      persist((prev) => ({
        ...prev,
        activities: [
          { id: uid(), date: new Date().toISOString(), ...item },
          ...prev.activities,
        ].slice(0, 30),
      }))
    },
    [persist],
  )

  const unlockAchievements = useCallback(
    (prev: GamificationState, nextState: AppState) => {
      const unlocked = new Set(prev.unlockedAchievements)
      if (nextState.goals.length >= 1) unlocked.add('firstGoal')
      if (nextState.habits.some((h) => h.currentStreak >= 10)) unlocked.add('habitMaster')
      if (nextState.transactions.length >= 50) unlocked.add('financePro')
      if (nextState.journal.length >= 30) unlocked.add('journalWriter')
      const newOnes = [...unlocked].filter((id) => !prev.unlockedAchievements.includes(id))
      newOnes.forEach(() => pushToast(t('gamification.achievementUnlocked')))
      return { ...prev, unlockedAchievements: [...unlocked] }
    },
    [pushToast, t],
  )

  const addXp = useCallback(
    (amount: number) => {
      persist((prev) => {
        const xp = prev.gamification.xp + amount
        const level = computeLevel(xp)
        const gamification = unlockAchievements(
          { ...prev.gamification, xp, level },
          prev,
        )
        if (level > prev.gamification.level) {
          pushToast(t('notifications.levelUpToast', { level }))
        }
        return { ...prev, gamification }
      })
    },
    [persist, pushToast, t, unlockAchievements],
  )

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      toasts,
      dismissToast: (id) => setToasts((prev) => prev.filter((t) => t.id !== id)),
      addXp,
      setDailyFocus: (focus) => persist((prev) => ({ ...prev, dailyFocus: focus })),
      updateProfile: (patch) => {
        persist((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }))
        pushToast(t('settings.saved'))
      },
      addGoal: (goal) => {
        const status =
          goal.progress >= 100
            ? 'completed'
            : goal.progress > 0
              ? 'in_progress'
              : 'not_started'
        persist((prev) => ({
          ...prev,
          goals: [...prev.goals, { ...goal, id: uid(), status }],
          gamification: unlockAchievements(prev.gamification, {
            ...prev,
            goals: [...prev.goals, { ...goal, id: 'tmp', status }],
          }),
        }))
        addXp(40)
        pushActivity({ messageKey: 'notifications.goalCreated' })
        pushToast(t('notifications.goalCreated'))
      },
      updateGoal: (id, patch) => {
        persist((prev) => ({
          ...prev,
          goals: prev.goals.map((g) => {
            if (g.id !== id) return g
            const merged = { ...g, ...patch }
            let status = merged.status
            if (merged.progress >= 100) status = 'completed'
            else if (merged.progress > 0) status = 'in_progress'
            else status = 'not_started'
            if (merged.deadline && new Date(merged.deadline) < new Date() && status !== 'completed') {
              status = 'overdue'
            }
            return { ...merged, status }
          }),
        }))
        pushToast(t('notifications.goalUpdated'))
      },
      deleteGoal: (id) => {
        persist((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) }))
        pushToast(t('notifications.goalDeleted'))
      },
      addTask: (task) => {
        persist((prev) => ({
          ...prev,
          tasks: [...prev.tasks, { ...task, id: uid(), completed: false }],
        }))
        addXp(15)
        pushToast(t('notifications.taskCreated'))
      },
      toggleTask: (id) => {
        persist((prev) => ({
          ...prev,
          tasks: prev.tasks.map((task) =>
            task.id === id ? { ...task, completed: !task.completed } : task,
          ),
        }))
        addXp(20)
        pushToast(t('notifications.taskCompleted'))
      },
      addHabit: (habit) => {
        persist((prev) => ({
          ...prev,
          habits: [
            ...prev.habits,
            {
              ...habit,
              id: uid(),
              currentStreak: 0,
              bestStreak: 0,
              completedDates: [],
            },
          ],
        }))
        pushToast(t('notifications.habitCreated'))
      },
      markHabitToday: (id) => {
        const day = todayKey()
        persist((prev) => ({
          ...prev,
          habits: prev.habits.map((h) => {
            if (h.id !== id) return h
            if (h.completedDates.includes(day)) return h
            const currentStreak = h.currentStreak + 1
            return {
              ...h,
              currentStreak,
              bestStreak: Math.max(h.bestStreak, currentStreak),
              completedDates: [...h.completedDates, day],
            }
          }),
          gamification: unlockAchievements(prev.gamification, prev),
        }))
        addXp(25)
        pushToast(t('notifications.habitDone'))
      },
      addTransaction: (tx, options) => {
        persist((prev) => {
          const savingsUsd = { ...prev.finance.savingsUsd }
          const alloc = options?.savingsUsd
          if (tx.type === 'income' && alloc) {
            const pots: SavingsPotId[] = ['savings', 'future', 'daughters']
            for (const pot of pots) {
              const part = alloc[pot]
              if (part && part > 0) savingsUsd[pot] += part
            }
          }
          const currency = options?.currency ?? tx.currency ?? 'TJS'
          const foreignAmount =
            currency !== 'TJS' ? (tx.foreignAmount ?? undefined) : undefined
          const fullTx: Transaction = {
            ...tx,
            id: uid(),
            currency: currency !== 'TJS' ? currency : undefined,
            foreignAmount,
            savingsUsd: tx.type === 'income' ? alloc : undefined,
          }
          return {
            ...prev,
            transactions: [fullTx, ...prev.transactions],
            finance: { ...prev.finance, savingsUsd },
            gamification: unlockAchievements(prev.gamification, {
              ...prev,
              transactions: [fullTx, ...prev.transactions],
            }),
          }
        })
        addXp(10)
        pushToast(t('notifications.transactionAdded'))
      },
      deleteTransaction: (id) => {
        persist((prev) => {
          const tx = prev.transactions.find((item) => item.id === id)
          if (!tx) return prev
          const savingsUsd = { ...prev.finance.savingsUsd }
          if (tx.type === 'income' && tx.savingsUsd) {
            const pots: SavingsPotId[] = ['savings', 'future', 'daughters']
            for (const pot of pots) {
              const part = tx.savingsUsd[pot]
              if (part && part > 0) {
                savingsUsd[pot] = Math.max(0, savingsUsd[pot] - part)
              }
            }
          }
          return {
            ...prev,
            transactions: prev.transactions.filter((item) => item.id !== id),
            finance: { ...prev.finance, savingsUsd },
          }
        })
        pushToast(t('notifications.transactionDeleted'))
      },
      updateFinanceRates: (rates) => {
        persist((prev) => ({
          ...prev,
          finance: {
            ...prev.finance,
            rates: { ...prev.finance.rates, ...rates },
          },
        }))
      },
      addJournalEntry: (entry) => {
        persist((prev) => ({
          ...prev,
          journal: [{ ...entry, id: uid(), date: new Date().toISOString() }, ...prev.journal],
          gamification: unlockAchievements(prev.gamification, {
            ...prev,
            journal: [{ ...entry, id: 'tmp', date: new Date().toISOString() }, ...prev.journal],
          }),
        }))
        addXp(15)
        pushToast(t('notifications.journalSaved'))
      },
      addVision: (vision) => {
        persist((prev) => ({
          ...prev,
          visions: [...prev.visions, { ...vision, id: uid() }],
        }))
        addXp(30)
        pushToast(t('notifications.visionAdded'))
      },
      exportData: () => {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `my-life-export-${todayKey()}.json`
        a.click()
        URL.revokeObjectURL(url)
        pushToast(t('settings.exportSuccess'))
      },
      levelTitleKey: (level) => {
        const idx = Math.min(level - 1, LEVEL_TITLES.length - 1)
        return `gamification.titles.${LEVEL_TITLES[idx]}`
      },
    }),
    [addXp, persist, pushActivity, pushToast, state, t, toasts, unlockAchievements],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}