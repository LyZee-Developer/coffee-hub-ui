import { describe, expect, it } from 'vitest'
import type { PermissionGroup, PermissionResponse } from '~/types/permission'
import { buildPermissionGroups, filterPermissionGroups, permissionsContaining } from '~/utils/PermissionGroupUtils'

function fakePermission(code: string, description: string): PermissionResponse {
  return {
    code, description, active: true,
    createdAt: '2026-12-24T00:00:00Z', createdBy: null, updatedAt: null, updatedBy: null
  }
}

const PERMISSIONS = [
  fakePermission('hr.employee', 'Employees'),
  fakePermission('hr.employee.create', 'Add staff'),
  fakePermission('hr.employee.update', 'Change staff'),
  fakePermission('order', 'Orders'),
  fakePermission('order.refund', 'Refund')
]
const ITEM_CODES = { 'hr.employee': ['hr.employee.create', 'hr.employee.update'], 'order': ['order.refund'], 'order.refund': [] }

const codesOf = (groups: PermissionGroup[]) => groups.map(group => group.permission.code)

describe('buildPermissionGroups', () => {
  it('keeps only permissions that have others in them, with their items', () => {
    const groups = buildPermissionGroups(PERMISSIONS, ITEM_CODES)
    expect(codesOf(groups)).toEqual(['hr.employee', 'order'])
    expect(groups[0]?.items.map(item => item.code)).toEqual(['hr.employee.create', 'hr.employee.update'])
  })

  it('skips items that are not in the list of active permissions', () => {
    expect(buildPermissionGroups(PERMISSIONS, { order: ['gone'] })).toEqual([])
  })
})

describe('filterPermissionGroups', () => {
  const groups = buildPermissionGroups(PERMISSIONS, ITEM_CODES)

  it('shows every group without a search text', () => {
    expect(filterPermissionGroups(groups, ' ')).toEqual(groups)
  })

  it('finds a group by its own text or by a permission in it', () => {
    expect(codesOf(filterPermissionGroups(groups, 'employees'))).toEqual(['hr.employee'])
    expect(codesOf(filterPermissionGroups(groups, 'REFUND'))).toEqual(['order'])
  })
})

describe('permissionsContaining', () => {
  it('finds the permissions that contain the code, directly or through another one', () => {
    expect(permissionsContaining('c', { a: ['b'], b: ['c'], x: ['y'] })).toEqual(['a', 'b'])
  })

  it('is empty when nothing contains the code', () => {
    expect(permissionsContaining('a', { a: ['b'], b: ['c'] })).toEqual([])
  })

  it('stops when the data already has a circle', () => {
    expect(permissionsContaining('a', { a: ['b'], b: ['a'] })).toEqual(['a', 'b'])
  })
})
