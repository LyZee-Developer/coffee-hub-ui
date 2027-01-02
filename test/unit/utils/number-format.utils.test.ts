import { describe, expect, it } from 'vitest'
import {
  caretAfterDigits,
  formatIdCard,
  formatPhone,
  formatSavedIdCard,
  formatSavedPhone,
  onlyDigits,
  toSavedIdCard
} from '~/utils/NumberFormatUtils'

describe('onlyDigits', () => {
  it('drops everything else and reads Khmer digits', () => {
    expect(onlyDigits('០១២-3a 4')).toBe('01234')
  })
})

describe('formatPhone', () => {
  it('groups 9 and 10 digits', () => {
    expect(formatPhone('012345678')).toBe('012 345 678')
    expect(formatPhone('0961234567')).toBe('096 123 4567')
  })

  it('has no space at the end while typing', () => {
    expect(formatPhone('012')).toBe('012')
    expect(formatPhone('0123')).toBe('012 3')
    expect(formatPhone('')).toBe('')
  })

  it('stops at 10 digits', () => {
    expect(formatPhone('096123456789')).toBe('096 123 4567')
  })

  it('turns the country code into 0', () => {
    expect(formatPhone('+855 12 345 678')).toBe('012 345 678')
    expect(formatPhone('855961234567')).toBe('096 123 4567')
  })
})

describe('formatIdCard', () => {
  it('groups the digits and stops at 10', () => {
    expect(formatIdCard('010203040')).toBe('010 203 040')
    expect(formatIdCard('N01020304055')).toBe('010 203 0405')
    // 855 is a normal start for an ID card, not a country code.
    expect(formatIdCard('85512345678')).toBe('855 123 4567')
  })
})

describe('saved numbers', () => {
  it('are grouped when they fit the rule', () => {
    expect(formatSavedPhone('012345678')).toBe('012 345 678')
    expect(formatSavedPhone('+855 12 345 678')).toBe('012 345 678')
    expect(formatSavedIdCard('010203040')).toBe('010 203 040')
    expect(formatSavedPhone(null)).toBeNull()
  })

  it('stay as they are when they do not, so nothing gets lost', () => {
    expect(formatSavedPhone('+66 81 234 5678')).toBe('+66 81 234 5678')
    expect(formatSavedPhone('+1 555 123 456')).toBe('+1 555 123 456')
    expect(formatSavedPhone('012 345 678 / 098 765 432')).toBe('012 345 678 / 098 765 432')
    expect(formatSavedIdCard('N0123456')).toBe('N0123456')
    expect(formatSavedIdCard('123456789012')).toBe('123456789012')
  })
})

describe('toSavedIdCard', () => {
  it('saves without spaces, and nothing as null', () => {
    expect(toSavedIdCard('010 203 040')).toBe('010203040')
    expect(toSavedIdCard('  ')).toBeNull()
    expect(toSavedIdCard('N 0123456')).toBe('N 0123456')
  })
})

describe('caretAfterDigits', () => {
  it('counts digits, not spaces', () => {
    expect(caretAfterDigits('012 345', 0)).toBe(0)
    expect(caretAfterDigits('012 345', 3)).toBe(3)
    expect(caretAfterDigits('012 345', 4)).toBe(5)
    expect(caretAfterDigits('012 345', 9)).toBe(7)
  })
})
