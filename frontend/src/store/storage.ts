import { DEFAULT_RATES } from '../lib/exchange'
import type { AppState } from '../types'

export const STORAGE_KEY = 'mylife-app-state'

export const defaultFinance: AppState['finance'] = {
  rates: { ...DEFAULT_RATES },
  savingsUsd: { savings: 0, future: 0, daughters: 0 },
}

function migrateFinance(raw: Partial<AppState['finance']> | undefined): AppState['finance'] {
  const rates = { ...defaultFinance.rates, ...raw?.rates }
  const savingsUsd = { ...defaultFinance.savingsUsd, ...raw?.savingsUsd }

  const legacy = raw as { savings?: Record<string, number> } | undefined
  if (legacy?.savings && !raw?.savingsUsd) {
    const old = legacy.savings
    if (typeof old.deposit10 === 'number') savingsUsd.savings += old.deposit10 / rates.tjsPerUsd
    if (typeof old.future === 'number') savingsUsd.future += old.future / rates.tjsPerUsd
    if (typeof old.daughters === 'number') savingsUsd.daughters += old.daughters / rates.tjsPerUsd
  }

  return { rates, savingsUsd }
}

export const defaultState: AppState = {
  profile: {
    displayName: '',
    email: '',
    notificationsEnabled: true,
  },
  goals: [],
  tasks: [],
  habits: [],
  transactions: [],
  finance: defaultFinance,
  journal: [],
  visions: [],
  gamification: {
    xp: 120,
    level: 1,
    unlockedAchievements: [],
  },
  dailyFocus: '',
  activities: [],
}

export function mergeAppState(partial: Partial<AppState>): AppState {
  return {
    ...defaultState,
    ...partial,
    profile: { ...defaultState.profile, ...partial.profile },
    finance: migrateFinance(partial.finance),
    gamification: { ...defaultState.gamification, ...partial.gamification },
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return mergeAppState({})
    const parsed = JSON.parse(raw) as AppState
    return mergeAppState(parsed)
  } catch {
    return mergeAppState({})
  }
}

export function saveState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}