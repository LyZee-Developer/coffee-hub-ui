import { toNumber } from './NumberUtils'

/**
 * Money helpers. The database stores money as NUMERIC (CLAUDE.md), so the API may send amounts as
 * numbers or as text ("12.50"); both are accepted. To add or compare money, work in whole minor units
 * (cents) with `toMinorUnits` / `sumMoney`, never by adding floats.
 *
 * The currency is always passed in (an ISO 4217 code such as 'USD' or 'KHR'): no default is assumed
 * until the business decides one. Formatting uses the browser's locale unless `locale` is given.
 */

/** Money as it may come from the API: a number or a numeric string. */
export type MoneyAmount = number | string

/**
 * How many decimals the currency uses, as defined by `Intl` (USD 2, JPY 0).
 * @example getCurrencyFractionDigits('USD') // 2
 * @example getCurrencyFractionDigits('JPY') // 0
 */
export function getCurrencyFractionDigits(currency: string): number {
  return new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2
}

/**
 * Money with its currency sign, or `null` when the amount isn't a number (show your own fallback).
 * @example formatCurrency(1234.5, 'USD', 'en-US') // '$1,234.50'
 * @example formatCurrency('12.5', 'USD', 'en-US') // '$12.50'
 * @example formatCurrency('abc', 'USD') // null
 */
export function formatCurrency(amount: MoneyAmount, currency: string, locale?: string): string | null {
  const value = toNumber(amount)
  if (value === null) return null
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value)
}

/**
 * Amount in whole minor units (cents for USD), rounded half away from zero. Returns `null` for non-numbers.
 * @example toMinorUnits('12.34', 'USD') // 1234
 * @example toMinorUnits(0.1 + 0.2, 'USD') // 30
 */
export function toMinorUnits(amount: MoneyAmount, currency: string): number | null {
  const value = toNumber(amount)
  if (value === null) return null
  const factor = 10 ** getCurrencyFractionDigits(currency)
  return Math.sign(value) * Math.round(Math.abs(value) * factor)
}

/**
 * Back from minor units to a normal amount.
 * @example fromMinorUnits(1234, 'USD') // 12.34
 */
export function fromMinorUnits(minorUnits: number, currency: string): number {
  return minorUnits / 10 ** getCurrencyFractionDigits(currency)
}

/**
 * Adds amounts of one currency without float errors. Amounts that aren't numbers are skipped.
 * @example sumMoney([0.1, 0.2], 'USD') // 0.3 (plain 0.1 + 0.2 gives 0.30000000000000004)
 * @example sumMoney(['10.50', 2], 'USD') // 12.5
 */
export function sumMoney(amounts: MoneyAmount[], currency: string): number {
  let totalMinorUnits = 0
  for (const amount of amounts) {
    totalMinorUnits += toMinorUnits(amount, currency) ?? 0
  }
  return fromMinorUnits(totalMinorUnits, currency)
}

/** Rounds half away from zero, the same way `toMinorUnits` does. */
function roundMinorUnits(value: number): number {
  return Math.sign(value) * Math.round(Math.abs(value))
}

/**
 * `amount - deduction` without float errors, or `null` when either isn't a number.
 * @example subtractMoney('10.00', 0.1, 'USD') // 9.9
 */
export function subtractMoney(amount: MoneyAmount, deduction: MoneyAmount, currency: string): number | null {
  const amountMinor = toMinorUnits(amount, currency)
  const deductionMinor = toMinorUnits(deduction, currency)
  if (amountMinor === null || deductionMinor === null) return null
  return fromMinorUnits(amountMinor - deductionMinor, currency)
}

/**
 * Unit price times quantity for an order line, or `null` when the price isn't a number.
 * @example multiplyMoney('2.35', 3, 'USD') // 7.05
 */
export function multiplyMoney(unitPrice: MoneyAmount, quantity: number, currency: string): number | null {
  const priceMinor = toMinorUnits(unitPrice, currency)
  if (priceMinor === null) return null
  return fromMinorUnits(roundMinorUnits(priceMinor * quantity), currency)
}

/**
 * `percent`% of the amount, rounded to the currency (e.g. tax or a discount), or `null` for non-numbers.
 * @example percentOfMoney(19.99, 10, 'USD') // 2
 */
export function percentOfMoney(amount: MoneyAmount, percent: number, currency: string): number | null {
  const amountMinor = toMinorUnits(amount, currency)
  if (amountMinor === null) return null
  return fromMinorUnits(roundMinorUnits((amountMinor * percent) / 100), currency)
}

/**
 * True when both are the same amount in that currency ('2.5' and 2.50 are the same).
 * @example isSameMoney('2.5', 2.5, 'USD') // true
 */
export function isSameMoney(first: MoneyAmount, second: MoneyAmount, currency: string): boolean {
  const firstMinor = toMinorUnits(first, currency)
  return firstMinor !== null && firstMinor === toMinorUnits(second, currency)
}

/**
 * Splits a total into `parts` shares that add up exactly; the first shares get the leftover cents (a split bill).
 * @example splitMoneyEvenly(10, 3, 'USD') // [3.34, 3.33, 3.33]
 */
export function splitMoneyEvenly(total: MoneyAmount, parts: number, currency: string): number[] {
  const totalMinor = toMinorUnits(total, currency)
  if (totalMinor === null || totalMinor < 0 || !Number.isInteger(parts) || parts < 1) {
    throw new RangeError('splitMoneyEvenly needs a total of 0 or more and a whole number of parts')
  }
  const shareMinor = Math.floor(totalMinor / parts)
  const leftover = totalMinor - shareMinor * parts
  return Array.from({ length: parts }, (_, index) => fromMinorUnits(shareMinor + (index < leftover ? 1 : 0), currency))
}

/**
 * Reads what a user typed in a price box: spaces and thousands commas are ignored. Returns `null` if it isn't a number.
 * Assumes "." as the decimal mark until the locale question (design-system Q7) is decided.
 * @example parseMoneyInput('1,234.50') // 1234.5
 * @example parseMoneyInput('abc') // null
 */
export function parseMoneyInput(text: string | null | undefined): number | null {
  if (typeof text !== 'string') return null
  return toNumber(text.replace(/[\s,]/g, ''))
}

/**
 * The amount with the currency's decimals but without its sign, for table columns. `null` for non-numbers.
 * @example formatAmount(1234.5, 'USD', 'en-US') // '1,234.50'
 * @example formatAmount(12000, 'KHR', 'en-US') // '12,000'
 */
export function formatAmount(amount: MoneyAmount, currency: string, locale?: string): string | null {
  const value = toNumber(amount)
  if (value === null) return null
  const digits = getCurrencyFractionDigits(currency)
  return new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)
}
