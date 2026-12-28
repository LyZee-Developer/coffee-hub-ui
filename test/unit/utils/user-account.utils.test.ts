import { describe, expect, it } from 'vitest'
import type { Problem, ProblemCode } from '~/types/problem'
import { userAccountSaveErrorKeys, userAccountStatusErrorKey } from '~/utils/UserAccountErrorUtils'
import { normalizeUsername, userAccountStatus, usernameProblem } from '~/utils/UserAccountUtils'

/** A fake error body as the API sends it. */
function problem(code: ProblemCode, fields: string[] = []): Problem {
  const errors = fields.map(field => ({ field, message: 'server text' }))
  return { status: 'error', message: 'Server text', timestamp: '2026-12-28T00:00:00Z', code, errors, data: null }
}

describe('userAccountStatus', () => {
  it('shows a switched-off login as disabled, even while it is locked', () => {
    expect(userAccountStatus({ enabled: true, locked: false })).toBe('active')
    expect(userAccountStatus({ enabled: true, locked: true })).toBe('locked')
    expect(userAccountStatus({ enabled: false, locked: true })).toBe('disabled')
  })
})

describe('usernameProblem', () => {
  it('accepts letters, digits and @, also in upper case and with spaces around', () => {
    expect(['sreyneang', 'dara2026', ' Neang@2026 '].map(usernameProblem)).toEqual([null, null, null])
    expect(normalizeUsername(' Neang@2026 ')).toBe('neang@2026')
  })

  it('refuses empty, too short, too long and other characters', () => {
    expect(usernameProblem('  ')).toBe('required')
    expect(['ab', 'a'.repeat(51), 'sok.dara', 'sok dara', 'ដារ៉ា'].map(usernameProblem)).toEqual(Array(5).fill('invalid'))
  })
})

describe('userAccountSaveErrorKeys', () => {
  it('puts a taken username under its field', () => {
    expect(userAccountSaveErrorKeys(problem('USERNAME_TAKEN', ['username']))).toEqual({
      fields: [{ name: 'username', messageKey: 'userAccounts.errors.usernameTaken' }],
      bannerKey: null
    })
  })

  it('marks the password box for both names the server uses, and ignores unknown fields', () => {
    for (const field of ['password', 'newPassword']) {
      const keys = userAccountSaveErrorKeys(problem('VALIDATION_FAILED', [field, 'other']))
      expect(keys.fields).toEqual([{ name: 'password', messageKey: 'userAccounts.errors.invalidField' }])
    }
  })

  it('shows the other problems in the banner', () => {
    expect(userAccountSaveErrorKeys(problem('USER_ACCOUNT_EXISTS')).bannerKey).toBe('userAccounts.errors.accountExists')
    expect(userAccountSaveErrorKeys(problem('EMPLOYEE_INACTIVE')).bannerKey).toBe('userAccounts.errors.employeeInactive')
    expect(userAccountSaveErrorKeys(problem('NOT_FOUND')).bannerKey).toBe('userAccounts.errors.notFound')
    expect(userAccountSaveErrorKeys(null).bannerKey).toBe('userAccounts.errors.saveFailed')
  })
})

describe('userAccountStatusErrorKey', () => {
  it('tells a missing login apart from a failed request', () => {
    expect(userAccountStatusErrorKey(problem('NOT_FOUND'))).toBe('userAccounts.errors.notFound')
    expect(userAccountStatusErrorKey(null)).toBe('userAccounts.errors.statusFailed')
  })
})
