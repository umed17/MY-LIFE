import type { FinanceState, Transaction } from '../types'
import { DEFAULT_RATES } from './exchange'

export function transactionBalance(transactions: Transaction[]) {
  return transactions.reduce(
    (sum, tx) => sum + (tx.type === 'income' ? tx.amount : -tx.amount),
    0,
  )
}

export function totalSavingsUsd(savingsUsd: FinanceState['savingsUsd']) {
  return savingsUsd.savings + savingsUsd.future + savingsUsd.daughters
}

export function totalSavingsTjs(finance: FinanceState) {
  const rate = finance.rates.tjsPerUsd || DEFAULT_RATES.tjsPerUsd
  return totalSavingsUsd(finance.savingsUsd) * rate
}

export function availableBalance(transactions: Transaction[], finance: FinanceState) {
  return transactionBalance(transactions) - totalSavingsTjs(finance)
}

export function amountToTjs(
  value: number,
  currency: 'TJS' | 'USD' | 'RUB',
  rates: FinanceState['rates'],
) {
  if (currency === 'USD') return value * rates.tjsPerUsd
  if (currency === 'RUB') return value * rates.tjsPerRub
  return value
}