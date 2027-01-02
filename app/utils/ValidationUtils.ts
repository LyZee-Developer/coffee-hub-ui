import type { FormError } from '@nuxt/ui'
import type { Problem } from '~/types/problem'
import { startOfDay } from './DateUtils'
import { getUtf8ByteLength } from './StringUtils'
/**
 * Small checks for form validation. Each returns true/false; the form decides the message.
 * They mirror the API's rules where the contract states them; the server still has the final say.
 * Password rules (8 characters, at most 72 bytes) live in `PasswordRulesUtils.ts`.
 * Phone and ID card numbers have no check here: their input only lets digits in (`NumberFormatUtils.ts`).
 */

/**
 * The simple "something@something.tld" check used by the login and employee forms.
 * Deliberately loose: the server decides what a valid email is.
 */
export const SIMPLE_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Contract limits (Feature 1 and 2) worth naming. */
export const MAX_EMAIL_LENGTH = 254

/**
 * True for a trimmed value that looks like an email and fits the 254-character limit.
 * @example isValidEmail(' dara@example.com ') // true
 * @example isValidEmail('dara@example') // false
 */
export function isValidEmail(value: string | null | undefined): boolean {
  const email = value?.trim() ?? ''
  return email.length <= MAX_EMAIL_LENGTH && SIMPLE_EMAIL_PATTERN.test(email)
}

/**
 * True when there is something: text that isn't only spaces, a non-empty array, or any other non-null value.
 * `0` and `false` count as filled in.
 * @example isFilled('  ') // false
 * @example isFilled([]) // false
 * @example isFilled(0) // true
 */
export function isFilled(value: unknown): boolean {
  if (value === null || value === undefined) return false
  if (typeof value === 'string') return value.trim() !== ''
  if (Array.isArray(value)) return value.length > 0
  return true
}

/**
 * True when the trimmed text has at least `min` characters.
 * @example hasMinLength('  ab ', 3) // false
 */
export function hasMinLength(value: string, min: number): boolean {
  return value.trim().length >= min
}

/**
 * True when the trimmed text has at most `max` characters (e.g. full name 150, phone 32).
 * @example hasMaxLength('Dara Lim', 150) // true
 */
export function hasMaxLength(value: string, max: number): boolean {
  return value.trim().length <= max
}

/**
 * True for a whole number above 0 (ids, quantities).
 * @example isPositiveInteger(3) // true
 * @example isPositiveInteger(1.5) // false
 */
export function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
}

/** Shape check only (optional +, then digits, spaces, dashes or brackets). No phone rule is agreed in a contract yet. */
export const SIMPLE_PHONE_PATTERN = /^\+?[0-9 ()-]{6,32}$/

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * True when the text looks like a phone number.
 * @example isValidPhone('+855 12 345 678') // true
 */
export function isValidPhone(value: string | null | undefined): boolean {
  return typeof value === 'string' && SIMPLE_PHONE_PATTERN.test(value.trim())
}

/**
 * True for an http(s) address.
 * @example isValidUrl('https://example.com/menu') // true
 * @example isValidUrl('javascript:alert(1)') // false
 */
export function isValidUrl(value: string | null | undefined): boolean {
  if (typeof value !== 'string' || value.trim() === '') return false
  try {
    const url = new URL(value.trim())
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    // Not a URL is the expected answer here, not an error.
    return false
  }
}

/**
 * True for a UUID like "123e4567-e89b-12d3-a456-426614174000".
 */
export function isValidUuid(value: string | null | undefined): boolean {
  return typeof value === 'string' && UUID_PATTERN.test(value)
}

/**
 * True when the number is between `min` and `max` (both included).
 * @example isInRange(5, 1, 10) // true
 */
export function isInRange(value: number, min: number, max: number): boolean {
  return Number.isFinite(value) && value >= min && value <= max
}

/**
 * True when both dates are set and `to` is not on an earlier day than `from`.
 * @example isValidDateRange(new Date(2026, 11, 1), new Date(2026, 11, 13)) // true
 */
export function isValidDateRange(from: Date | null | undefined, to: Date | null | undefined): boolean {
  if (!from || !to) return false
  return startOfDay(to).getTime() >= startOfDay(from).getTime()
}

/**
 * True when the text is at most `maxBytes` bytes in UTF-8 (each Khmer letter is 3 bytes).
 * @example hasMaxBytes('abc', 72) // true
 */
export function hasMaxBytes(value: string, maxBytes: number): boolean {
  return getUtf8ByteLength(value) <= maxBytes
}

/**
 * The API's field errors (400 VALIDATION_FAILED, 409 EMAIL_TAKEN) in the shape `UForm` shows under each field:
 * `formRef.value?.setErrors(toFormErrors(problem))`.
 * @example toFormErrors({ errors: [{ field: 'email', message: 'Already used.' }] }) // [{ name: 'email', message: 'Already used.' }]
 */
export function toFormErrors(problem: Pick<Problem, 'errors'> | null | undefined): FormError[] {
  return (problem?.errors ?? []).map(error => ({ name: error.field, message: error.message }))
}
