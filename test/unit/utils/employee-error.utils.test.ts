import { describe, expect, it } from 'vitest'
import type { Problem } from '~/types/problem'
import { employeeSaveErrorKeys, employeeStatusErrorKey } from '~/utils/EmployeeErrorUtils'

/** A made-up error answer with the given code and field errors. */
function problem(code: Problem['code'], fields: string[] = []): Problem {
  return {
    status: 'error',
    message: 'English text the UI never shows',
    timestamp: '2026-12-23T03:10:00Z',
    code,
    errors: fields.map(field => ({ field, message: 'server text' })),
    data: null
  }
}

describe('employeeSaveErrorKeys', () => {
  it('puts a taken ID card number under its field', () => {
    expect(employeeSaveErrorKeys(problem('CARD_IDENTITY_TAKEN'))).toEqual({
      fields: [{ name: 'cardIdentityNo', messageKey: 'employees.errors.cardTaken' }],
      bannerKey: null
    })
  })

  it('puts the last-owner rule under the role', () => {
    expect(employeeSaveErrorKeys(problem('LAST_ACTIVE_OWNER')).fields).toEqual([
      { name: 'roleId', messageKey: 'employees.errors.lastOwnerRole' }
    ])
  })

  it('gives known fields their own message and ignores fields the form does not have', () => {
    const keys = employeeSaveErrorKeys(problem('VALIDATION_FAILED', ['branchIds', 'phone1', 'sort']))
    expect(keys.fields).toEqual([
      { name: 'branchIds', messageKey: 'employees.errors.branchesInvalid' },
      { name: 'phone1', messageKey: 'employees.errors.invalidField' }
    ])
    expect(keys.bannerKey).toBe('employees.errors.checkFields')
  })

  it('shows a banner for a bad request, a network error or an unknown code', () => {
    expect(employeeSaveErrorKeys(problem('MALFORMED_REQUEST')).bannerKey).toBe('employees.errors.saveFailed')
    expect(employeeSaveErrorKeys(null).bannerKey).toBe('employees.errors.saveFailed')
    expect(employeeSaveErrorKeys(problem('NOT_FOUND')).bannerKey).toBe('employees.errors.notFound')
  })
})

describe('employeeStatusErrorKey', () => {
  it('explains the last-owner rule, a missing employee, and anything else', () => {
    expect(employeeStatusErrorKey(problem('LAST_ACTIVE_OWNER'))).toBe('employees.errors.lastOwnerStatus')
    expect(employeeStatusErrorKey(problem('NOT_FOUND'))).toBe('employees.errors.notFound')
    expect(employeeStatusErrorKey(null)).toBe('employees.errors.statusFailed')
  })
})
