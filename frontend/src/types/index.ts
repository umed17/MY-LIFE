export type GoalStatus = 'not_started' | 'in_progress' | 'completed' | 'overdue'
export type GoalPriority = 'low' | 'medium' | 'high'
export type GoalCategory = 'health' | 'career' | 'finance' | 'education' | 'personal' | 'other'

export interface Goal {
  id: string
  title: string
  description: string
  category: GoalCategory
  priority: GoalPriority
  startDate: string
  deadline: string
  progress: number
  status: GoalStatus
  milestones: string[]
}

export type TaskDifficulty = 'easy' | 'medium' | 'hard'

export interface PlannerTask {
  id: string
  title: string
  description: string
  date: string
  startTime: string
  endTime: string
  difficulty: TaskDifficulty
  highPriority: boolean
  completed: boolean
}

export type HabitFrequency = 'daily' | 'weekly'

export interface Habit {
  id: string
  title: string
  frequency: HabitFrequency
  currentStreak: number
  bestStreak: number
  completedDates: string[]
}

export type TransactionType = 'income' | 'expense'

export type SavingsPotId = 'savings' | 'future' | 'daughters'

export type MoneyCurrency = 'TJS' | 'USD' | 'RUB'

export interface Transaction {
  id: string
  type: TransactionType
  /** Amount stored in TJS for charts and balance */
  amount: number
  currency?: MoneyCurrency
  /** Original amount if currency is not TJS */
  foreignAmount?: number
  note: string
  date: string
  savingsUsd?: Partial<Record<SavingsPotId, number>>
}

export interface FinanceState {
  rates: {
    tjsPerUsd: number
    tjsPerRub: number
  }
  /** Savings balances tracked in US dollars */
  savingsUsd: Record<SavingsPotId, number>
}

export type Mood = 'great' | 'good' | 'okay' | 'low' | 'bad'

export interface JournalEntry {
  id: string
  content: string
  mood: Mood
  tags: string[]
  date: string
}

export interface VisionItem {
  id: string
  title: string
  description: string
  targetDate: string
}

export interface UserProfile {
  displayName: string
  email: string
  notificationsEnabled: boolean
}

export interface GamificationState {
  xp: number
  level: number
  unlockedAchievements: string[]
}

export interface ActivityItem {
  id: string
  messageKey: string
  messageParams?: Record<string, string | number>
  date: string
}

export interface AppState {
  profile: UserProfile
  goals: Goal[]
  tasks: PlannerTask[]
  habits: Habit[]
  transactions: Transaction[]
  finance: FinanceState
  journal: JournalEntry[]
  visions: VisionItem[]
  gamification: GamificationState
  dailyFocus: string
  activities: ActivityItem[]
}