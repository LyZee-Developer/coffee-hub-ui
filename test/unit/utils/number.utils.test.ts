import { describe, expect, it } from 'vitest'
import { clamp, formatNumber, formatPercent, roundTo, toNumber, toPositiveInteger } from '~/utils/NumberUtils'

describe('toNumber', () => {
  it('reads numbers and numeric text', () => {
    expect(toNumber(12.5)).toBe(12.5)
    expect(toNumber('12.5')).toBe(12.5)
    expect(toNumber(' 7 ')).toBe(7)
  })

  it('returns null instead of guessing', () => {
    expect(toNumber('')).toBeNull()
    expect(toNumber('   ')).toBeNull()
    expect(toNumber('abc')).toBeNull()
    expect(toNumber(Number.NaN)).toBeNull()
    expect(toNumber(Number.POSITIVE_INFINITY)).toBeNull()
    expect(toNumber(null)).toBeNull()
  })
})

describe('toPositiveInteger', () => {
  it('accepts whole numbers above 0', () => {
    expect(toPositiveInteger('3')).toBe(3)
    expect(toPositiveInteger(7)).toBe(7)
  })

  it('rejects 0, negatives, decimals and text', () => {
    expect(toPositiveInteger('0')).toBeNull()
    expect(toPositiveInteger('-2')).toBeNull()
    expect(toPositiveInteger('2.5')).toBeNull()
    expect(toPositiveInteger('two')).toBeNull()
    expect(toPositiveInteger('')).toBeNull()
  })
})

describe('clamp', () => {
  it('keeps the value inside the range', () => {
    expect(clamp(150, 1, 100)).toBe(100)
    expect(clamp(-5, 0, 10)).toBe(0)
    expect(clamp(5, 0, 10)).toBe(5)
  })
})

describe('roundTo', () => {
  it('avoids the float rounding surprise', () => {
    expect(roundTo(1.005, 2)).toBe(1.01)
  })

  it('rounds half away from zero', () => {
    expect(roundTo(2.5)).toBe(3)
    expect(roundTo(-2.5)).toBe(-3)
  })
})

describe('formatNumber / formatPercent', () => {
  it('adds thousands separators for the locale', () => {
    expect(formatNumber(1234567.891, { maximumFractionDigits: 1 }, 'en-US')).toBe('1,234,567.9')
  })

  it('formats a 0-1 share as a percentage', () => {
    expect(formatPercent(0.256, 1, 'en-US')).toBe('25.6%')
    expect(formatPercent(1, 0, 'en-US')).toBe('100%')
  })
})
