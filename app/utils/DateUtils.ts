/**
 * Date and time helpers. The API sends instants as ISO-8601 UTC text ("2026-12-13T08:30:00Z");
 * these helpers show them in the user's local time. Pure functions, safe anywhere.
 * Formats follow ui-spec Feature 2: 24h clock and "13 Dec 2026" until the locale question
 * (design-system Q7) is decided. Every formatter takes an optional `locale` for tests and later changes.
 */

/** Anything these helpers accept as a date. */
export type DateInput = Date | string | number | null | undefined

const MS_PER_MINUTE = 60_000
const MS_PER_DAY = 86_400_000

/**
 * A valid `Date`, or `null` for empty or unreadable input.
 * @example toDate('2026-12-13T08:30:00Z') // Date
 * @example toDate('not a date') // null
 */
export function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === '') return null
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/**
 * True when both dates fall on the same local calendar day.
 * @example isSameDay(new Date(2026, 11, 13, 1), new Date(2026, 11, 13, 23)) // true
 */
export function isSameDay(first: DateInput, second: DateInput): boolean {
  const a = toDate(first)
  const b = toDate(second)
  return !!a && !!b && a.toDateString() === b.toDateString()
}

/**
 * Midnight (local time) at the start of the date's day.
 * @example startOfDay(new Date(2026, 11, 13, 14, 35)) // 13 Dec 2026 00:00 local
 */
export function startOfDay(value: Date): Date {
  const date = new Date(value.getTime())
  date.setHours(0, 0, 0, 0)
  return date
}

/**
 * A new date `days` calendar days later (negative goes back). Keeps the local time across DST changes.
 * @example addDays(new Date(2026, 11, 31), 1) // 1 Jan 2027
 */
export function addDays(value: Date, days: number): Date {
  const date = new Date(value.getTime())
  date.setDate(date.getDate() + days)
  return date
}

/**
 * A new date `minutes` later (negative goes back).
 * @example addMinutes(new Date(2026, 11, 13, 14, 35), 30) // 15:05
 */
export function addMinutes(value: Date, minutes: number): Date {
  return new Date(value.getTime() + minutes * MS_PER_MINUTE)
}

/**
 * Whole calendar days from `from` to `to` (negative when `to` is earlier), ignoring the time of day.
 * @example differenceInDays(new Date(2026, 11, 13, 23), new Date(2026, 11, 15, 1)) // 2
 */
export function differenceInDays(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / MS_PER_DAY)
}

/**
 * "14:35" (24h).
 * @example formatTime(new Date(2026, 11, 13, 14, 35)) // '14:35'
 */
export function formatTime(value: DateInput, locale?: string): string | null {
  const date = toDate(value)
  if (!date) return null
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date)
}

/**
 * "13 Dec 2026".
 * @example formatShortDate('2026-12-13T08:30:00Z', 'en-GB') // '13 Dec 2026'
 */
export function formatShortDate(value: DateInput, locale?: string): string | null {
  const date = toDate(value)
  if (!date) return null
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

/**
 * "13 Dec 2026, 08:42".
 * @example formatDateTime(new Date(2026, 11, 13, 8, 42), 'en-GB') // '13 Dec 2026, 08:42'
 */
export function formatDateTime(value: DateInput, locale?: string): string | null {
  const date = toDate(value)
  if (!date) return null
  return `${formatShortDate(date, locale)}, ${formatTime(date, locale)}`
}

/**
 * "14:35" when it is today, "14 Dec, 09:10" on another day. Used for "Locked until".
 * @example formatClockTime(new Date()) // e.g. '14:35'
 */
export function formatClockTime(value: DateInput, locale?: string, now: Date = new Date()): string | null {
  const date = toDate(value)
  if (!date) return null
  const time = formatTime(date, locale)
  if (isSameDay(date, now)) return time
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(date)
  return `${day}, ${time}`
}

/**
 * "3 minutes ago", "in 2 days", "yesterday", relative to `now`. Picks the largest fitting unit.
 * @example formatRelativeTime(addMinutes(now, -3), 'en', now) // '3 minutes ago'
 */
export function formatRelativeTime(value: DateInput, locale?: string, now: Date = new Date()): string | null {
  const date = toDate(value)
  if (!date) return null
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const diffMinutes = Math.round((date.getTime() - now.getTime()) / MS_PER_MINUTE)

  if (Math.abs(diffMinutes) < 60) return formatter.format(diffMinutes, 'minute')
  const diffHours = Math.round(diffMinutes / 60)
  if (Math.abs(diffHours) < 24) return formatter.format(diffHours, 'hour')
  return formatter.format(differenceInDays(now, date), 'day')
}

/**
 * The ISO-8601 UTC text the API expects for instants.
 * @example toIsoUtc(new Date(Date.UTC(2026, 11, 13, 8, 30))) // '2026-12-13T08:30:00.000Z'
 */
export function toIsoUtc(value: Date): string {
  return value.toISOString()
}

/**
 * The last millisecond of the date's day (local time). For API ranges prefer "before the next day's start".
 * @example endOfDay(new Date(2026, 11, 13, 9)) // 13 Dec 2026 23:59:59.999 local
 */
export function endOfDay(value: Date): Date {
  const date = new Date(value.getTime())
  date.setHours(23, 59, 59, 999)
  return date
}

/**
 * Monday 00:00 of the date's week (local time).
 * @example startOfWeek(new Date(2026, 11, 13)) // Mon 7 Dec 2026 00:00
 */
export function startOfWeek(value: Date): Date {
  const date = startOfDay(value)
  const daysSinceMonday = (date.getDay() + 6) % 7
  return addDays(date, -daysSinceMonday)
}

/**
 * The 1st of the date's month at 00:00 (local time).
 * @example startOfMonth(new Date(2026, 11, 13)) // 1 Dec 2026 00:00
 */
export function startOfMonth(value: Date): Date {
  return new Date(value.getFullYear(), value.getMonth(), 1)
}

/**
 * The last millisecond of the date's month (local time).
 * @example endOfMonth(new Date(2026, 1, 3)) // 28 Feb 2026 23:59:59.999
 */
export function endOfMonth(value: Date): Date {
  return new Date(value.getFullYear(), value.getMonth() + 1, 0, 23, 59, 59, 999)
}

/**
 * A new date `months` later; the day is kept, or moved to the month's last day when it doesn't exist.
 * @example addMonths(new Date(2026, 0, 31), 1) // 28 Feb 2026
 */
export function addMonths(value: Date, months: number): Date {
  const date = new Date(value.getTime())
  const day = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + months)
  const lastDayOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  date.setDate(Math.min(day, lastDayOfMonth))
  return date
}

/**
 * True when the date is today (local time).
 * @example isToday(new Date()) // true
 */
export function isToday(value: DateInput, now: Date = new Date()): boolean {
  return isSameDay(value, now)
}

/**
 * True when the moment is before now.
 * @example isPast('2020-01-01T00:00:00Z') // true
 */
export function isPast(value: DateInput, now: Date = new Date()): boolean {
  const date = toDate(value)
  return !!date && date.getTime() < now.getTime()
}

/**
 * True when the moment is after now.
 * @example isFuture(addDays(new Date(), 1)) // true
 */
export function isFuture(value: DateInput, now: Date = new Date()): boolean {
  const date = toDate(value)
  return !!date && date.getTime() > now.getTime()
}

/**
 * True on Saturday and Sunday.
 * @example isWeekend(new Date(2026, 11, 13)) // true (Sunday)
 */
export function isWeekend(value: Date): boolean {
  const day = value.getDay()
  return day === 0 || day === 6
}

/**
 * Whole minutes from `from` to `to` (negative when `to` is earlier).
 * @example differenceInMinutes(new Date(2026, 11, 13, 8, 0), new Date(2026, 11, 13, 9, 30)) // 90
 */
export function differenceInMinutes(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / MS_PER_MINUTE)
}

/**
 * True when the date's day is between `from` and `to` (both days included, time ignored).
 * @example isDateInRange(new Date(2026, 11, 13, 22), new Date(2026, 11, 1), new Date(2026, 11, 13)) // true
 */
export function isDateInRange(value: Date, from: Date, to: Date): boolean {
  const day = startOfDay(value).getTime()
  return day >= startOfDay(from).getTime() && day <= startOfDay(to).getTime()
}

/**
 * Every day from `from` to `to` (both included), at 00:00 local. Empty when `to` is earlier.
 * @example getDatesInRange(new Date(2026, 11, 1), new Date(2026, 11, 3)).length // 3
 */
export function getDatesInRange(from: Date, to: Date): Date[] {
  const dates: Date[] = []
  const last = startOfDay(to)
  for (let day = startOfDay(from); day.getTime() <= last.getTime(); day = addDays(day, 1)) {
    dates.push(day)
  }
  return dates
}

/**
 * A calendar date as "yyyy-mm-dd" in local time, for `<input type="date">` and API date fields
 * (not for instants: use `toIsoUtc` for those).
 * @example toIsoDate(new Date(2026, 11, 3)) // '2026-12-03'
 */
export function toIsoDate(value: Date): string {
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return `${value.getFullYear()}-${month}-${day}`
}

/**
 * Reads "yyyy-mm-dd" as a LOCAL date, or `null` when it isn't a real date.
 * Why not `new Date('2026-12-13')`: that is midnight UTC, which shows as 12 Dec in time zones behind UTC.
 * @example parseIsoDate('2026-12-13') // 13 Dec 2026 00:00 local
 * @example parseIsoDate('2026-02-31') // null
 */
export function parseIsoDate(text: string | null | undefined): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text?.trim() ?? '')
  if (!match) return null
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const date = new Date(year, month - 1, day)
  const isRealDate = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  return isRealDate ? date : null
}

/**
 * Short weekday name.
 * @example formatWeekday(new Date(2026, 11, 13), 'en-GB') // 'Sun'
 */
export function formatWeekday(value: DateInput, locale?: string): string | null {
  const date = toDate(value)
  if (!date) return null
  return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date)
}

/**
 * Month and year, for report headers.
 * @example formatMonthYear(new Date(2026, 11, 13), 'en-GB') // 'Dec 2026'
 */
export function formatMonthYear(value: DateInput, locale?: string): string | null {
  const date = toDate(value)
  if (!date) return null
  return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(date)
}

export type PartOfDay = 'morning' | 'afternoon' | 'evening'

/** Hours (local time) where the afternoon and the evening start, for greetings. */
const AFTERNOON_STARTS_AT = 12
const EVENING_STARTS_AT = 18

/**
 * Which part of the day `value` falls in, for "Good morning" style greetings.
 * @example getPartOfDay(new Date(2026, 11, 13, 9)) // 'morning'
 */
export function getPartOfDay(value: Date = new Date()): PartOfDay {
  const hour = value.getHours()
  if (hour < AFTERNOON_STARTS_AT) return 'morning'
  if (hour < EVENING_STARTS_AT) return 'afternoon'
  return 'evening'
}

export interface Clock12Parts {
  /** "9:05" (hours not padded). */
  time: string
  /** "07" */
  seconds: string
  /** Show with a translation (AM/PM, ព្រឹក/ល្ងាច). */
  period: 'am' | 'pm'
}

const HOURS_ON_A_12_HOUR_CLOCK = 12

/**
 * The parts of a 12-hour clock, so the screen can style each one and translate AM/PM.
 * @example getClock12Parts(new Date(2026, 11, 13, 21, 5, 7)) // { time: '9:05', seconds: '07', period: 'pm' }
 */
export function getClock12Parts(value: Date): Clock12Parts {
  const hours24 = value.getHours()
  // 0 -> 12 (midnight), 13 -> 1 ...
  const hours12 = hours24 % HOURS_ON_A_12_HOUR_CLOCK || HOURS_ON_A_12_HOUR_CLOCK
  const minutes = String(value.getMinutes()).padStart(2, '0')
  return {
    time: `${hours12}:${minutes}`,
    seconds: String(value.getSeconds()).padStart(2, '0'),
    period: hours24 < HOURS_ON_A_12_HOUR_CLOCK ? 'am' : 'pm'
  }
}
