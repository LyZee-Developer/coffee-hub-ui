/**
 * Number helpers. Pure functions, safe anywhere.
 * Formatting uses the browser's locale (`undefined`) until the design system picks one (design-system Q7);
 * every formatter takes an optional `locale` so tests and later features can fix it.
 * For money use `CurrencyUtils.ts`, not these.
 */

/**
 * Reads a number from a number or numeric text. Returns `null` for anything else (no silent 0).
 * @example toNumber('12.5') // 12.5
 * @example toNumber(' 7 ') // 7
 * @example toNumber('abc') // null
 * @example toNumber('') // null
 */
export function toNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value !== 'string' || value.trim() === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

/**
 * Reads a whole number above 0 (an id, a page number). Returns `null` for anything else.
 * @example toPositiveInteger('3') // 3
 * @example toPositiveInteger('0') // null
 * @example toPositiveInteger('2.5') // null
 */
export function toPositiveInteger(value: unknown): number | null {
  const number = toNumber(value)
  return number !== null && Number.isInteger(number) && number > 0 ? number : null
}

/**
 * Keeps `value` between `min` and `max` (both included).
 * @example clamp(150, 1, 100) // 100
 * @example clamp(-5, 0, 10) // 0
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/**
 * Rounds half away from zero to `decimals` places, without the usual float surprise.
 * @example roundTo(1.005, 2) // 1.01 (Math.round(1.005 * 100) / 100 gives 1)
 * @example roundTo(-2.5) // -3
 */
export function roundTo(value: number, decimals = 0): number {
  const factor = 10 ** decimals
  const rounded = Math.round(Math.abs(value) * factor + Number.EPSILON * factor) / factor
  return Math.sign(value) * rounded
}

/**
 * Number with thousands separators for the locale.
 * @example formatNumber(1234567.891, { maximumFractionDigits: 1 }, 'en-US') // '1,234,567.9'
 */
export function formatNumber(value: number, options: Intl.NumberFormatOptions = {}, locale?: string): string {
  return new Intl.NumberFormat(locale, options).format(value)
}

/**
 * A share (0 to 1) as a percentage.
 * @example formatPercent(0.256, 1, 'en-US') // '25.6%'
 * @example formatPercent(1, 0, 'en-US') // '100%'
 */
export function formatPercent(share: number, decimals = 0, locale?: string): string {
  return formatNumber(share, { style: 'percent', minimumFractionDigits: decimals, maximumFractionDigits: decimals }, locale)
}

/**
 * True for a real number (not NaN, not Infinity).
 * @example isFiniteNumber(3) // true
 * @example isFiniteNumber(Number.NaN) // false
 */
export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

/**
 * True when `min <= value <= max` (both ends included).
 * @example isBetween(5, 1, 10) // true
 */
export function isBetween(value: number, min: number, max: number): boolean {
  return value >= min && value <= max
}

/**
 * `dividend / divisor`, or `fallback` when the divisor is 0 (so a report shows 0 instead of Infinity).
 * @example safeDivide(10, 4) // 2.5
 * @example safeDivide(10, 0) // 0
 */
export function safeDivide(dividend: number, divisor: number, fallback = 0): number {
  return divisor === 0 ? fallback : dividend / divisor
}

/**
 * What percent `part` is of `total` (0-100). A total of 0 gives 0.
 * @example percentage(25, 200) // 12.5
 */
export function percentage(part: number, total: number): number {
  return safeDivide(part, total) * 100
}

/**
 * Average of the numbers; an empty list gives 0.
 * @example average([2, 4, 9]) // 5
 */
export function average(values: readonly number[]): number {
  if (values.length === 0) return 0
  return values.reduce((total, value) => total + value, 0) / values.length
}

/**
 * Short form for dashboards.
 * @example formatCompactNumber(1250, 'en') // '1.3K'
 * @example formatCompactNumber(2_400_000, 'en') // '2.4M'
 */
export function formatCompactNumber(value: number, locale?: string): string {
  return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}
