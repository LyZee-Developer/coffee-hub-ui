import { describe, expect, it } from 'vitest'
import type { PermissionResponse } from '~/types/permission'
import {
  filterPermissions, hasSameCodes, normalizePermissionCode, permissionCodeProblem, withPermissionCodes
} from '~/utils/PermissionListUtils'

function fakePermission(code: string, description: string, active = true): PermissionResponse {
  return {
    code, description, active,
    createdAt: '2026-12-24T00:00:00Z', createdBy: null, updatedAt: null, updatedBy: null
  }
}

const PERMISSIONS = [
  fakePermission('employee.create', 'Create employees'),
  fakePermission('employee.view', 'View employees'),
  fakePermission('order.refund', 'Refund an Order', false)
]

const codesOf = (permissions: PermissionResponse[]) => permissions.map(permission => permission.code)

describe('filterPermissions', () => {
  it('shows everything without a filter', () => {
    expect(filterPermissions(PERMISSIONS, ' ', 'all')).toEqual(PERMISSIONS)
  })

  it('finds text in the code', () => {
    expect(codesOf(filterPermissions(PERMISSIONS, 'Employee.', 'all'))).toEqual(['employee.create', 'employee.view'])
  })

  it('finds text in the description, ignoring letter case', () => {
    expect(codesOf(filterPermissions(PERMISSIONS, 'an ORDER', 'all'))).toEqual(['order.refund'])
  })

  it('filters by status', () => {
    expect(codesOf(filterPermissions(PERMISSIONS, '', 'active'))).toEqual(['employee.create', 'employee.view'])
    expect(codesOf(filterPermissions(PERMISSIONS, '', 'inactive'))).toEqual(['order.refund'])
  })
})

describe('permission codes (design 4.3)', () => {
  it('are saved trimmed and in lower case', () => {
    expect(normalizePermissionCode(' Employee.View ')).toBe('employee.view')
  })

  it.each([
    ['  ', 'required'],
    ['a', 'tooShort'],
    ['employee view', 'badCharacters'],
    ['បុគ្គលិក', 'badCharacters'],
    ['.employee', 'badCharacters'],
    ['employee.', 'badCharacters'],
    ['employee..view', 'badCharacters'],
    ['Employee_View2', null],
    ['hr.employee.create', null]
  ])('"%s" gives %s', (code, expected) => {
    expect(permissionCodeProblem(code)).toBe(expected)
  })
})

describe('ticked codes', () => {
  it('are added once and sorted, or removed', () => {
    expect(withPermissionCodes(['b'], ['a', 'b'], true)).toEqual(['a', 'b'])
    expect(withPermissionCodes(['a', 'b'], ['a'], false)).toEqual(['b'])
  })

  it('are compared in any order', () => {
    expect(hasSameCodes(['a', 'b'], ['b', 'a'])).toBe(true)
    expect(hasSameCodes(['a'], ['b'])).toBe(false)
  })
})
