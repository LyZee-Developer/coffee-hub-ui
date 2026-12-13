import { describe, expect, it } from 'vitest'
import { hasMaxLength, hasMinLength, isFilled, isPositiveInteger, isValidEmail, MAX_EMAIL_LENGTH } from '~/utils/ValidationUtils'
import { isPasswordTooLong, PASSWORD_MAX_BYTES } from '~/utils/PasswordRulesUtils'

describe('isValidEmail', () => {
  it('accepts a simple address, ignoring outer spaces', () => {
    expect(isValidEmail('dara@example.com')).toBe(true)
    expect(isValidEmail(' dara@example.com ')).toBe(true)
  })

  it('rejects missing parts, spaces inside and empty values', () => {
    expect(isValidEmail('dara@example')).toBe(false)
    expect(isValidEmail('dara example@x.com')).toBe(false)
    expect(isValidEmail('')).toBe(false)
    expect(isValidEmail(null)).toBe(false)
  })

  it('rejects addresses over the 254-character limit', () => {
    const tooLong = `${'a'.repeat(MAX_EMAIL_LENGTH)}@x.com`
    expect(isValidEmail(tooLong)).toBe(false)
  })
})

describe('isFilled', () => {
  it('needs real content', () => {
    expect(isFilled('  ')).toBe(false)
    expect(isFilled([])).toBe(false)
    expect(isFilled(null)).toBe(false)
    expect(isFilled('a')).toBe(true)
    expect(isFilled([1])).toBe(true)
    expect(isFilled(0)).toBe(true)
    expect(isFilled(false)).toBe(true)
  })
})

describe('length checks', () => {
  it('measures trimmed text', () => {
    expect(hasMinLength('  ab ', 3)).toBe(false)
    expect(hasMinLength('abc', 3)).toBe(true)
    expect(hasMaxLength(' abc ', 3)).toBe(true)
    expect(hasMaxLength('abcd', 3)).toBe(false)
  })
})

describe('isPositiveInteger', () => {
  it('accepts whole numbers above 0 only', () => {
    expect(isPositiveInteger(3)).toBe(true)
    expect(isPositiveInteger(0)).toBe(false)
    expect(isPositiveInteger(1.5)).toBe(false)
    expect(isPositiveInteger('3')).toBe(false)
  })
})

describe('isPasswordTooLong (password-rules, contract 3.9a)', () => {
  it('allows 72 ASCII characters and refuses 73', () => {
    expect(isPasswordTooLong('a'.repeat(PASSWORD_MAX_BYTES))).toBe(false)
    expect(isPasswordTooLong('a'.repeat(PASSWORD_MAX_BYTES + 1))).toBe(true)
  })

  it('counts bytes, so 25 Khmer letters (75 bytes) are too long', () => {
    expect(isPasswordTooLong('ក'.repeat(25))).toBe(true)
  })
})
