export interface ExchangeRates {
  /** Somoni per 1 US dollar */
  tjsPerUsd: number
  /** Somoni per 1 Russian ruble */
  tjsPerRub: number
}

export const DEFAULT_RATES: ExchangeRates = {
  tjsPerUsd: 10.95,
  tjsPerRub: 0.115,
}

export function tjsToUsd(amountTjs: number, rates: ExchangeRates) {
  if (!rates.tjsPerUsd) return 0
  return amountTjs / rates.tjsPerUsd
}

export function usdToTjs(amountUsd: number, rates: ExchangeRates) {
  return amountUsd * rates.tjsPerUsd
}

export function tjsToRub(amountTjs: number, rates: ExchangeRates) {
  if (!rates.tjsPerRub) return 0
  return amountTjs / rates.tjsPerRub
}

export function rubToTjs(amountRub: number, rates: ExchangeRates) {
  return amountRub * rates.tjsPerRub
}

export function formatUsd(amount: number, lang: string) {
  return new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'tg-TJ', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatRub(amount: number, lang: string) {
  return new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'tg-TJ', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(amount)
}