import { PiggyBank, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState, type Dispatch, type SetStateAction } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatRub, formatUsd, tjsToRub, tjsToUsd, usdToTjs } from '../lib/exchange'
import {
  amountToTjs,
  availableBalance,
  totalSavingsTjs,
  totalSavingsUsd,
  transactionBalance,
} from '../lib/finance'
import { formatCurrency, formatDate } from '../lib/format'
import { EmptyState } from '../components/ui/EmptyState'
import { GlassCard } from '../components/ui/GlassCard'
import { Modal } from '../components/ui/Modal'
import { useApp } from '../store/AppContext'
import type { MoneyCurrency, SavingsPotId, TransactionType } from '../types'

const pots: { id: SavingsPotId; labelKey: string }[] = [
  { id: 'savings', labelKey: 'finance.savingsMain' },
  { id: 'future', labelKey: 'finance.savingsFuture' },
  { id: 'daughters', labelKey: 'finance.savingsDaughters' },
]

const emptySavingsForm = () => ({ savings: '', future: '', daughters: '' })

type TxForm = {
  type: TransactionType
  currency: MoneyCurrency
  amount: string
  note: string
  date: string
  savingsUsd: Record<SavingsPotId, string>
}

export function FinancePage() {
  const { t, i18n } = useTranslation()
  const { state, addTransaction, deleteTransaction, updateFinanceRates } = useApp()
  const lang = i18n.language === 'ru' ? 'ru' : 'tg'
  const finance = state.finance

  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState<TxForm>(() => ({
    type: 'income',
    currency: 'USD',
    amount: '',
    note: '',
    date: new Date().toISOString().slice(0, 10),
    savingsUsd: emptySavingsForm(),
  }))

  const monthKey = new Date().toISOString().slice(0, 7)

  const monthlyIncome = state.transactions
    .filter((tx) => tx.type === 'income' && tx.date.startsWith(monthKey))
    .reduce((sum, tx) => sum + tx.amount, 0)

  const monthlyExpenses = state.transactions
    .filter((tx) => tx.type === 'expense' && tx.date.startsWith(monthKey))
    .reduce((sum, tx) => sum + tx.amount, 0)

  const balance = transactionBalance(state.transactions)
  const savingsUsdTotal = totalSavingsUsd(finance.savingsUsd)
  const savingsTjsTotal = totalSavingsTjs(finance)
  const freeBalance = availableBalance(state.transactions, finance)

  const amountNum = Number(form.amount) || 0
  const amountTjs = amountToTjs(amountNum, form.currency, finance.rates)
  const previewTjs =
    form.currency === 'TJS' ? amountNum : amountTjs
  const previewUsd =
    form.currency === 'USD' ? amountNum : tjsToUsd(amountTjs, finance.rates)
  const previewRub =
    form.currency === 'RUB' ? amountNum : tjsToRub(amountTjs, finance.rates)

  const chartData = useMemo(() => {
    const days: Record<string, { day: string; income: number; expenses: number }> = {}
    state.transactions.forEach((tx) => {
      const key = tx.date
      if (!days[key]) days[key] = { day: key, income: 0, expenses: 0 }
      if (tx.type === 'income') days[key].income += tx.amount
      else days[key].expenses += tx.amount
    })
    return Object.values(days)
      .sort((a, b) => a.day.localeCompare(b.day))
      .slice(-7)
      .map((row) => ({
        ...row,
        dayLabel: formatDate(row.day, lang, { day: 'numeric', month: 'short' }),
      }))
  }, [lang, state.transactions])

  const resetForm = () => {
    setForm({
      type: 'expense',
      currency: 'TJS',
      amount: '',
      note: '',
      date: new Date().toISOString().slice(0, 10),
      savingsUsd: emptySavingsForm(),
    })
  }

  const submit = () => {
    const foreign = Number(form.amount)
    if (!foreign || foreign <= 0) {
      setError(t('validation.invalidAmount'))
      return
    }
    const amount = amountToTjs(foreign, form.currency, finance.rates)
    if (amount <= 0) {
      setError(t('validation.invalidAmount'))
      return
    }

    let savingsUsd: Partial<Record<SavingsPotId, number>> | undefined
    if (form.type === 'income') {
      const parsed: Partial<Record<SavingsPotId, number>> = {}
      let totalAllocUsd = 0
      for (const pot of pots) {
        const v = Number(form.savingsUsd[pot.id])
        if (v > 0) {
          parsed[pot.id] = v
          totalAllocUsd += v
        }
      }
      if (totalAllocUsd > 0) {
        const incomeUsd =
          form.currency === 'USD' ? foreign : tjsToUsd(amount, finance.rates)
        if (totalAllocUsd > incomeUsd + 0.001) {
          setError(t('finance.errors.savingsExceedsIncome'))
          return
        }
        const allocTjs = usdToTjs(totalAllocUsd, finance.rates)
        if (allocTjs > amount + 0.01) {
          setError(t('finance.errors.savingsExceedsIncome'))
          return
        }
        savingsUsd = parsed
      }
    }

    addTransaction(
      {
        type: form.type,
        amount,
        foreignAmount: form.currency !== 'TJS' ? foreign : undefined,
        note: form.note,
        date: form.date,
      },
      { currency: form.currency, savingsUsd },
    )
    resetForm()
    setOpen(false)
    setError('')
  }

  const openNewTx = () => {
    setForm({
      type: 'income',
      currency: 'USD',
      amount: '',
      note: '',
      date: new Date().toISOString().slice(0, 10),
      savingsUsd: emptySavingsForm(),
    })
    setError('')
    setOpen(true)
  }

  const allocatedUsd = pots.reduce(
    (sum, pot) => sum + (Number(form.savingsUsd[pot.id]) || 0),
    0,
  )
  const incomeUsdForRemainder =
    form.currency === 'USD'
      ? amountNum
      : form.type === 'income'
        ? tjsToUsd(amountTjs, finance.rates)
        : 0
  const savingsOverIncome =
    form.type === 'income' &&
    amountNum > 0 &&
    allocatedUsd > incomeUsdForRemainder + 0.001
  const remainderUsd =
    form.type === 'income' && amountNum > 0 && !savingsOverIncome
      ? Math.max(0, incomeUsdForRemainder - allocatedUsd)
      : 0

  return (
    <div className="page">
      <div className="page-top">
        <h1>{t('finance.title')}</h1>
        <button type="button" className="btn primary" onClick={openNewTx}>
          <Plus size={16} />
          {t('finance.addTransaction')}
        </button>
      </div>

      <div className="stats-grid">
        <GlassCard className="stat-card">
          <p className="stat-label">{t('finance.monthlyIncome')}</p>
          <p className="stat-value">{formatCurrency(monthlyIncome, lang)}</p>
        </GlassCard>
        <GlassCard className="stat-card">
          <p className="stat-label">{t('finance.monthlyExpenses')}</p>
          <p className="stat-value">{formatCurrency(monthlyExpenses, lang)}</p>
        </GlassCard>
        <GlassCard className="stat-card">
          <p className="stat-label">{t('finance.balance')}</p>
          <p className="stat-value">{formatCurrency(balance, lang)}</p>
        </GlassCard>
        <GlassCard className="stat-card">
          <p className="stat-label">{t('finance.availableBalance')}</p>
          <p className="stat-value">{formatCurrency(freeBalance, lang)}</p>
        </GlassCard>
      </div>

      <GlassCard>
        <div className="card-head">
          <h2>{t('finance.savingsTitle')}</h2>
          <span className="pill">{formatUsd(savingsUsdTotal, lang)}</span>
        </div>
        {savingsUsdTotal > 0 && (
          <p className="muted">
            ≈ {formatCurrency(savingsTjsTotal, lang)} ({t('finance.conversion')})
          </p>
        )}
        <div className="savings-grid">
          {pots.map((pot, i) => {
            const usd = finance.savingsUsd[pot.id]
            const tjs = usdToTjs(usd, finance.rates)
            return (
              <GlassCard key={pot.id} delay={i * 0.04} className="savings-pot-card">
                <div className="card-head">
                  <h3>
                    <PiggyBank size={16} /> {t(pot.labelKey)}
                  </h3>
                </div>
                <p className="stat-value savings-pot-value">{formatUsd(usd, lang)}</p>
                <p className="muted">≈ {formatCurrency(tjs, lang)}</p>
              </GlassCard>
            )
          })}
        </div>
      </GlassCard>

      <GlassCard>
        <h2>{t('finance.exchangeTitle')}</h2>
        <RatesFields t={t} rates={finance.rates} onChange={updateFinanceRates} />
      </GlassCard>

      <GlassCard>
        <h2>{t('finance.chartTitle')}</h2>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(163,230,53,0.12)" />
              <XAxis dataKey="dayLabel" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value ?? 0), lang)}
                labelFormatter={(label) => String(label)}
              />
              <Legend />
              <Bar dataKey="income" name={t('finance.income')} fill="#84cc16" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expenses" name={t('finance.expenses')} fill="#3f6212" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <h2>{t('finance.history')}</h2>
      {state.transactions.length === 0 ? (
        <EmptyState title={t('finance.emptyTitle')} description={t('finance.emptyDesc')} />
      ) : (
        <ul className="list finance-list">
          {state.transactions.map((tx) => (
            <li key={tx.id} className="finance-list-row">
              <div>
                <strong>
                  {tx.note ||
                    (tx.type === 'income' ? t('finance.typeIncome') : t('finance.typeExpense'))}
                </strong>
                <small>{formatDate(tx.date, lang)}</small>
                {tx.type === 'income' && tx.savingsUsd && (
                  <small className="tx-savings-line">
                    {t('finance.savingsAllocated')}:{' '}
                    {formatUsd(
                      (tx.savingsUsd.savings ?? 0) +
                        (tx.savingsUsd.future ?? 0) +
                        (tx.savingsUsd.daughters ?? 0),
                      lang,
                    )}
                  </small>
                )}
              </div>
              <div className="finance-list-actions">
                <span className={tx.type === 'income' ? 'money plus' : 'money minus'}>
                  {tx.type === 'income' ? '+' : '-'}
                  {tx.foreignAmount && tx.currency && tx.currency !== 'TJS'
                    ? `${formatUsd(tx.currency === 'USD' ? tx.foreignAmount : tjsToUsd(tx.amount, finance.rates), lang)} · `
                    : ''}
                  {formatCurrency(tx.amount, lang)}
                </span>
                <button
                  type="button"
                  className="btn icon ghost finance-delete"
                  title={t('finance.deleteTransaction')}
                  aria-label={t('finance.deleteTransaction')}
                  onClick={() => deleteTransaction(tx.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={open}
        title={t('finance.addTransaction')}
        onClose={() => {
          setOpen(false)
          setError('')
        }}
      >
        <TransactionForm
          t={t}
          form={form}
          setForm={setForm}
          error={error}
          savingsOverIncome={savingsOverIncome}
          lang={lang}
          previewTjs={previewTjs}
          previewUsd={previewUsd}
          previewRub={previewRub}
          allocatedUsd={allocatedUsd}
          remainderUsd={remainderUsd}
          onClearError={() => setError('')}
          onCancel={() => {
            setOpen(false)
            setError('')
          }}
          onSubmit={submit}
        />
      </Modal>
    </div>
  )
}

function RatesFields({
  t,
  rates,
  onChange,
}: {
  t: (key: string) => string
  rates: { tjsPerUsd: number; tjsPerRub: number }
  onChange: (patch: Partial<{ tjsPerUsd: number; tjsPerRub: number }>) => void
}) {
  return (
    <div className="rates-grid form-grid">
      <label>
        {t('finance.tjsPerUsd')}
        <input
          type="number"
          step="0.01"
          className="field"
          value={rates.tjsPerUsd}
          onChange={(e) => onChange({ tjsPerUsd: Number(e.target.value) })}
        />
      </label>
      <label>
        {t('finance.tjsPerRub')}
        <input
          type="number"
          step="0.001"
          className="field"
          value={rates.tjsPerRub}
          onChange={(e) => onChange({ tjsPerRub: Number(e.target.value) })}
        />
      </label>
    </div>
  )
}

function currencyLabel(t: (key: string) => string, c: MoneyCurrency) {
  if (c === 'USD') return t('finance.currencyUsd')
  if (c === 'RUB') return t('finance.currencyRub')
  return t('finance.currencyTjs')
}

function TransactionForm({
  t,
  form,
  setForm,
  error,
  savingsOverIncome,
  lang,
  previewTjs,
  previewUsd,
  previewRub,
  allocatedUsd,
  remainderUsd,
  onClearError,
  onCancel,
  onSubmit,
}: {
  t: (key: string) => string
  form: TxForm
  setForm: Dispatch<SetStateAction<TxForm>>
  error: string
  savingsOverIncome: boolean
  lang: string
  previewTjs: number
  previewUsd: number
  previewRub: number
  allocatedUsd: number
  remainderUsd: number
  onClearError: () => void
  onCancel: () => void
  onSubmit: () => void
}) {
  const amountNum = Number(form.amount) || 0
  return (
    <div className="form-grid">
      <label>
        {t('common.status')}
        <select
          className="field"
          value={form.type}
          onChange={(e) => {
            const type = e.target.value as TransactionType
            onClearError()
            setForm((f) => ({
              ...f,
              type,
              currency: type === 'income' ? 'USD' : 'TJS',
              savingsUsd: type === 'income' ? f.savingsUsd : emptySavingsForm(),
            }))
          }}
        >
          <option value="income">{t('finance.typeIncome')}</option>
          <option value="expense">{t('finance.typeExpense')}</option>
        </select>
      </label>
      <label>
        {t('finance.currency')}
        <select
          className="field"
          value={form.currency}
          onChange={(e) => {
            onClearError()
            setForm((f) => ({ ...f, currency: e.target.value as MoneyCurrency }))
          }}
        >
          <option value="TJS">{currencyLabel(t, 'TJS')}</option>
          <option value="USD">{currencyLabel(t, 'USD')}</option>
          <option value="RUB">{currencyLabel(t, 'RUB')}</option>
        </select>
      </label>
      <label>
        {t('finance.amount')} ({currencyLabel(t, form.currency)})
        <input
          type="number"
          className="field"
          value={form.amount}
          onChange={(e) => {
            onClearError()
            setForm((f) => ({ ...f, amount: e.target.value }))
          }}
        />
      </label>
      {amountNum > 0 && (
        <div className="conversion-panel">
          <p className="conversion-title">{t('finance.conversion')}</p>
          {form.currency !== 'TJS' && <p>{formatCurrency(previewTjs, lang)}</p>}
          {form.currency !== 'USD' && <p>{formatUsd(previewUsd, lang)}</p>}
          {form.currency !== 'RUB' && <p>{formatRub(previewRub, lang)}</p>}
        </div>
      )}
      {form.type === 'income' && (
        <fieldset className="savings-fieldset">
          <legend>{t('finance.savingsAtIncome')}</legend>
          <p className="muted">{t('finance.savingsAtIncomeHint')}</p>
          {pots.map((pot) => (
            <label key={pot.id}>
              {t(pot.labelKey)} (USD)
              <input
                type="number"
                step="0.01"
                min="0"
                className="field"
                value={form.savingsUsd[pot.id]}
                onChange={(e) => {
                  onClearError()
                  setForm((f) => ({
                    ...f,
                    savingsUsd: { ...f.savingsUsd, [pot.id]: e.target.value },
                  }))
                }}
              />
            </label>
          ))}
          {amountNum > 0 && allocatedUsd > 0 && (
            <div className="conversion-panel">
              <p>
                {t('finance.savingsTotalUsd')}: {formatUsd(allocatedUsd, lang)}
              </p>
              {!savingsOverIncome && (
                <p>
                  {t('finance.savingsRemainderUsd')}: {formatUsd(remainderUsd, lang)}
                </p>
              )}
            </div>
          )}
          {savingsOverIncome && (
            <p className="form-error">{t('finance.errors.savingsExceedsIncome')}</p>
          )}
        </fieldset>
      )}
      <label>
        {t('finance.note')}
        <input className="field" value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} />
      </label>
      <label>
        {t('common.date')}
        <input
          type="date"
          className="field"
          value={form.date}
          onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
        />
      </label>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onCancel}>
          {t('common.cancel')}
        </button>
        <button type="button" className="btn primary" onClick={onSubmit}>
          {t('common.save')}
        </button>
      </div>
    </div>
  )
}