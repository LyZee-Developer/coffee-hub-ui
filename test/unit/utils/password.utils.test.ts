import { describe, expect, it } from 'vitest'
import { newPasswordProblem, PASSWORD_MAX_LENGTH } from '~/utils/PasswordRulesUtils'
import { passwordSaveErrorKeys } from '~/utils/PasswordErrorUtils'
import type { Problem, ProblemCode } from '~/types/problem'

/** A fake failed answer with the given code. */
function problemWith(code: ProblemCode): Problem {
  return { status: 'error', message: 'fake', timestamp: '2026-12-23T00:00:00Z', code, errors: [], data: null }
}

describe('newPasswordProblem (contract Phase 5, password rule)', () => {
  it('asks for a password when it is empty', () => {
    expect(newPasswordProblem('', 'dara')).toBe('required')
  })

  it('refuses fewer than 8 characters', () => {
    expect(newPasswordProblem('abc1234', 'dara')).toBe('tooShort')
  })

  it('refuses more than 128 characters', () => {
    expect(newPasswordProblem('a'.repeat(PASSWORD_MAX_LENGTH + 1), 'dara')).toBe('tooLong')
  })

  it('refuses more than 72 bytes even when under 128 characters', () => {
    // A Khmer letter is 3 bytes: 25 letters = 75 bytes.
    expect(newPasswordProblem('ក'.repeat(25), 'dara')).toBe('tooManyBytes')
  })

  it('refuses the username, ignoring letter case', () => {
    expect(newPasswordProblem('Admin@9900', 'admin@9900')).toBe('sameAsUsername')
  })

  it('accepts a password that follows every rule, spaces included', () => {
    expect(newPasswordProblem('fake pass 2026', 'dara')).toBeNull()
  })
})

describe('passwordSaveErrorKeys', () => {
  it('marks the current password when it is wrong', () => {
    expect(passwordSaveErrorKeys(problemWith('INVALID_CREDENTIALS'))).toEqual({
      fields: [{ name: 'currentPassword', messageKey: 'settings.password.errors.currentWrong' }],
      bannerKey: null
    })
  })

  it('marks the new password when the server refuses it', () => {
    expect(passwordSaveErrorKeys(problemWith('VALIDATION_FAILED')).fields[0]?.name).toBe('newPassword')
  })

  it('shows a banner for a locked login', () => {
    expect(passwordSaveErrorKeys(problemWith('ACCOUNT_LOCKED')).bannerKey).toBe('settings.password.errors.locked')
  })

  it('shows the general banner for a network error', () => {
    expect(passwordSaveErrorKeys(null)).toEqual({ fields: [], bannerKey: 'settings.password.errors.saveFailed' })
  })
})
