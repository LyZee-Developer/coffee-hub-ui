import { ID_CARD_MAX_DIGITS, PHONE_MAX_DIGITS } from '~/constant/NumberFormatConstant'

/**
 * Phone and ID card numbers, shown in groups: "012 345 678", "096 123 4567". Pure functions only.
 * `format...` is for typing: digits only, extra ones are dropped. `formatSaved...` is for numbers that are saved
 * already: one that doesn't fit the rule (an old or foreign number) stays as it is, so nothing gets lost.
 */

const KHMER_DIGITS = '០១២៣៤៥៦៧៨៩'
/** Cambodia's country code. +855 12 345 678 is the same phone as 012 345 678. */
const COUNTRY_CODE = '855'
/** The shortest number with a country code: 855 and 8 more digits. */
const COUNTRY_CODE_MIN_DIGITS = 11

/**
 * Only the digits, with Khmer digits as 0-9.
 * @example onlyDigits('០12-3a') // '0123'
 */
export function onlyDigits(text: string): string {
  return text.replace(/[០-៩]/g, digit => String(KHMER_DIGITS.indexOf(digit))).replace(/\D/g, '')
}

/** The phone while someone types. @example formatPhone('+855 12345678') // '012 345 678' */
export function formatPhone(text: string): string {
  return groupDigits(phoneDigits(text).slice(0, PHONE_MAX_DIGITS))
}

/** The ID card number while someone types. @example formatIdCard('010203040') // '010 203 040' */
export function formatIdCard(text: string): string {
  return groupDigits(onlyDigits(text).slice(0, ID_CARD_MAX_DIGITS))
}

/**
 * A saved phone, for tables and forms.
 * @example formatSavedPhone('012345678') // '012 345 678'
 * @example formatSavedPhone('+66 81 234 5678') // '+66 81 234 5678'
 */
export function formatSavedPhone(saved: string | null): string | null {
  if (saved === null) return null
  const withoutCountryCode = saved.replace(`+${COUNTRY_CODE}`, '')
  const digits = phoneDigits(saved)
  const fitsRule = hasOnlyDigitsAndSeparators(withoutCountryCode) && digits.length <= PHONE_MAX_DIGITS
  return fitsRule ? groupDigits(digits) : saved
}

/** A saved ID card number, for the details and the form. @example formatSavedIdCard('010203040') // '010 203 040' */
export function formatSavedIdCard(saved: string | null): string | null {
  if (saved === null) return null
  const digits = onlyDigits(saved)
  const fitsRule = hasOnlyDigitsAndSeparators(saved) && digits.length <= ID_CARD_MAX_DIGITS
  return fitsRule ? groupDigits(digits) : saved
}

/**
 * The ID card number to save: without the spaces. The server compares the text, so with spaces the same card
 * could be saved twice.
 * @example toSavedIdCard('010 203 040') // '010203040'
 */
export function toSavedIdCard(shown: string): string | null {
  const text = shown.trim()
  const saved = hasOnlyDigitsAndSeparators(text) ? onlyDigits(text) : text
  return saved || null
}

/**
 * Where the cursor goes in `text` so that `digitCount` digits are before it. Keeps the cursor in place while the
 * spaces around it move.
 * @example caretAfterDigits('012 345', 4) // 5
 */
export function caretAfterDigits(text: string, digitCount: number): number {
  let digitsSeen = 0
  for (let index = 0; index < text.length; index++) {
    if (digitsSeen === digitCount) return index
    if (text[index] !== ' ') digitsSeen++
  }
  return text.length
}

function phoneDigits(text: string): string {
  const digits = onlyDigits(text)
  const hasCountryCode = digits.startsWith(COUNTRY_CODE) && digits.length >= COUNTRY_CODE_MIN_DIGITS
  return hasCountryCode ? `0${digits.slice(COUNTRY_CODE.length)}` : digits
}

/** Groups of 3, 3 and the rest. */
function groupDigits(digits: string): string {
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)].filter(group => group !== '').join(' ')
}

function hasOnlyDigitsAndSeparators(text: string): boolean {
  return /^[\d\s().-]*$/.test(text)
}
