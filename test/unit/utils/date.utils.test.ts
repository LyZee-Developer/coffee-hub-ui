import { describe, expect, it } from 'vitest'
import {
  addDays,
  addMinutes,
  differenceInDays,
  getClock12Parts,
  formatClockTime,
  formatDateTime,
  formatRelativeTime,
  formatShortDate,
  formatTime,
  getPartOfDay,
  isSameDay,
  startOfDay,
  toDate,
  toIsoUtc
} from '~/utils/DateUtils'

// Dates are built in local time (new Date(y, m, d, h, min)) so results don't depend on the test machine's time zone.
const LOCALE = 'en-GB'
const afternoon = new Date(2026, 11, 13, 14, 35)

describe('toDate', () => {
  it('reads ISO text, numbers and dates', () => {
    expect(toDate('2026-12-13T08:30:00Z')?.toISOString()).toBe('2026-12-13T08:30:00.000Z')
    expect(toDate(0)?.getTime()).toBe(0)
    expect(toDate(afternoon)?.getTime()).toBe(afternoon.getTime())
  })

  it('returns a copy, not the same Date object', () => {
    expect(toDate(afternoon)).not.toBe(afternoon)
  })

  it('returns null for empty or unreadable input', () => {
    expect(toDate(null)).toBeNull()
    expect(toDate(undefined)).toBeNull()
    expect(toDate('')).toBeNull()
    expect(toDate('not a date')).toBeNull()
  })
})

describe('day arithmetic', () => {
  it('compares calendar days', () => {
    expect(isSameDay(new Date(2026, 11, 13, 1), new Date(2026, 11, 13, 23))).toBe(true)
    expect(isSameDay(new Date(2026, 11, 13), new Date(2026, 11, 14))).toBe(false)
    expect(isSameDay(null, afternoon)).toBe(false)
  })

  it('moves by days and minutes without changing the input', () => {
    expect(addDays(new Date(2026, 11, 31), 1)).toEqual(new Date(2027, 0, 1))
    expect(addMinutes(afternoon, 30)).toEqual(new Date(2026, 11, 13, 15, 5))
    expect(afternoon).toEqual(new Date(2026, 11, 13, 14, 35))
  })

  it('finds midnight and whole-day differences', () => {
    expect(startOfDay(afternoon)).toEqual(new Date(2026, 11, 13))
    expect(differenceInDays(new Date(2026, 11, 13, 23), new Date(2026, 11, 15, 1))).toBe(2)
    expect(differenceInDays(new Date(2026, 11, 15), new Date(2026, 11, 13))).toBe(-2)
  })
})

describe('formatters', () => {
  it('formats time, date and both', () => {
    expect(formatTime(afternoon, LOCALE)).toBe('14:35')
    expect(formatShortDate(afternoon, LOCALE)).toBe('13 Dec 2026')
    expect(formatDateTime(new Date(2026, 11, 13, 8, 42), LOCALE)).toBe('13 Dec 2026, 08:42')
  })

  it('returns null for missing dates', () => {
    expect(formatTime(null)).toBeNull()
    expect(formatShortDate('nope')).toBeNull()
    expect(formatDateTime(undefined)).toBeNull()
    expect(formatClockTime(null)).toBeNull()
  })

  it('shows only the time for today and adds the day otherwise', () => {
    expect(formatClockTime(afternoon, LOCALE, new Date(2026, 11, 13, 9))).toBe('14:35')
    expect(formatClockTime(new Date(2026, 11, 14, 9, 10), LOCALE, afternoon)).toBe('14 Dec, 09:10')
  })

  it('describes time relative to now', () => {
    expect(formatRelativeTime(addMinutes(afternoon, -3), 'en', afternoon)).toBe('3 minutes ago')
    expect(formatRelativeTime(addMinutes(afternoon, 120), 'en', afternoon)).toBe('in 2 hours')
    expect(formatRelativeTime(addDays(afternoon, -1), 'en', afternoon)).toBe('yesterday')
  })

  it('writes ISO UTC text for the API', () => {
    expect(toIsoUtc(new Date(Date.UTC(2026, 11, 13, 8, 30)))).toBe('2026-12-13T08:30:00.000Z')
  })
})

describe('getPartOfDay', () => {
  it('is morning before noon, afternoon until 18:00, then evening', () => {
    expect(getPartOfDay(new Date(2026, 11, 13, 11, 59))).toBe('morning')
    expect(getPartOfDay(new Date(2026, 11, 13, 12, 0))).toBe('afternoon')
    expect(getPartOfDay(new Date(2026, 11, 13, 18, 0))).toBe('evening')
  })
})

describe('getClock12Parts', () => {
  it('splits the time into a 12-hour time, seconds and AM/PM', () => {
    expect(getClock12Parts(new Date(2026, 11, 13, 21, 5, 7))).toEqual({ time: '9:05', seconds: '07', period: 'pm' })
    expect(getClock12Parts(new Date(2026, 11, 13, 9, 30, 0))).toEqual({ time: '9:30', seconds: '00', period: 'am' })
  })

  it('shows midnight as 12 AM and noon as 12 PM', () => {
    expect(getClock12Parts(new Date(2026, 11, 13, 0, 0, 0)).time).toBe('12:00')
    expect(getClock12Parts(new Date(2026, 11, 13, 0, 0, 0)).period).toBe('am')
    expect(getClock12Parts(new Date(2026, 11, 13, 12, 0, 0)).period).toBe('pm')
  })
})
