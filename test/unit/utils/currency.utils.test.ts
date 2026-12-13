import { describe, expect, it } from 'vitest'
import { formatCurrency, fromMinorUnits, getCurrencyFractionDigits, sumMoney, toMinorUnits } from '~/utils/CurrencyUtils'

describe('getCurrencyFractionDigits', () => {
  it('uses the currency\'s own decimals', () => {
    expect(getCurrencyFractionDigits('USD')).toBe(2)
    expect(getCurrencyFractionDigits('JPY')).toBe(0)
  })
})

describe('formatCurrency', () => {
  it('formats numbers and numeric text from the API', () => {
    expect(formatCurrency(1234.5, 'USD', 'en-US')).toBe('$1,234.50')
    expect(formatCurrency('12.5', 'USD', 'en-US')).toBe('$12.50')
  })

  it('returns null for amounts that are not numbers', () => {
    expect(formatCurrency('abc', 'USD', 'en-US')).toBeNull()
    expect(formatCurrency('', 'USD', 'en-US')).toBeNull()
  })
})

describe('toMinorUnits / fromMinorUnits', () => {
  it('converts to whole cents without float noise', () => {
    expect(toMinorUnits('12.34', 'USD')).toBe(1234)
    expect(toMinorUnits(0.1 + 0.2, 'USD')).toBe(30)
    expect(toMinorUnits(-1.5, 'USD')).toBe(-150)
    expect(toMinorUnits(500, 'JPY')).toBe(500)
  })

  it('returns null for non-numbers and converts back', () => {
    expect(toMinorUnits('x', 'USD')).toBeNull()
    expect(fromMinorUnits(1234, 'USD')).toBe(12.34)
  })
})

describe('sumMoney', () => {
  it('adds without the 0.1 + 0.2 problem', () => {
    expect(sumMoney([0.1, 0.2], 'USD')).toBe(0.3)
    expect(sumMoney(['10.50', 2, '0.25'], 'USD')).toBe(12.75)
  })

  it('skips amounts that are not numbers and returns 0 for nothing', () => {
    expect(sumMoney(['abc', 1], 'USD')).toBe(1)
    expect(sumMoney([], 'USD')).toBe(0)
  })
})
