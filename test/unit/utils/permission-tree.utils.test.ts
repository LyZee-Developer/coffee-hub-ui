import { describe, expect, it } from 'vitest'
import type { PermissionResponse } from '~/types/permission'
import {
  buildPermissionTree, codesFrom, filterPermissions, hasSameCodes, normalizePermissionCode, parentChoices,
  permissionCodeProblem, withPermissionCodes
} from '~/utils/PermissionTreeUtils'

/** A fake permission; the description is the code in capitals. */
function fakePermission(code: string, parentCode: string | null = null, active = true): PermissionResponse {
  return {
    code, parentCode, description: code.toUpperCase(), active,
    createdAt: '2026-12-24T00:00:00Z', createdBy: null, updatedAt: null, updatedBy: null
  }
}

// employee > employee_view > employee_view_salary (off); order
const PERMISSIONS = [
  fakePermission('employee'),
  fakePermission('employee_view', 'employee'),
  fakePermission('employee_view_salary', 'employee_view', false),
  fakePermission('order')
]

const codesOf = (permissions: PermissionResponse[]) => permissions.map(permission => permission.code)

describe('buildPermissionTree', () => {
  it('puts children under their parent, at every level', () => {
    const tree = buildPermissionTree(PERMISSIONS)
    expect(tree.map(node => node.permission.code)).toEqual(['employee', 'order'])
    expect(tree[0]?.children[0]?.children[0]?.permission.code).toBe('employee_view_salary')
  })

  it('works when a child comes before its parent in the list', () => {
    const tree = buildPermissionTree([fakePermission('a_child', 'z_parent'), fakePermission('z_parent')])
    expect(tree).toHaveLength(1)
    expect(tree[0]?.children).toHaveLength(1)
  })

  it('keeps one whose parent is missing at the top level', () => {
    expect(buildPermissionTree([fakePermission('lost', 'missing')])).toHaveLength(1)
  })
})

describe('filterPermissions', () => {
  it('shows everything without a filter', () => {
    expect(filterPermissions(PERMISSIONS, ' ', 'all')).toEqual(PERMISSIONS)
  })

  it('keeps everything above a match', () => {
    expect(codesOf(filterPermissions(PERMISSIONS, 'salary', 'all'))).toEqual(['employee', 'employee_view', 'employee_view_salary'])
  })

  it('finds text in the description, ignoring letter case', () => {
    const list = [fakePermission('x'), { ...fakePermission('y'), description: 'Refund an Order' }]
    expect(codesOf(filterPermissions(list, 'refund AN', 'all'))).toEqual(['y'])
  })

  it('filters by status', () => {
    expect(codesOf(filterPermissions(PERMISSIONS, '', 'active'))).toEqual(['employee', 'employee_view', 'order'])
  })
})

describe('codesFrom', () => {
  it('returns the permission and everything below it', () => {
    expect([...codesFrom(PERMISSIONS, 'employee')]).toEqual(['employee', 'employee_view', 'employee_view_salary'])
  })
})

describe('parentChoices (design 4.3 and 4.4)', () => {
  it('offers only active parents to a new permission', () => {
    expect(codesOf(parentChoices(PERMISSIONS, null))).toEqual(['employee', 'employee_view', 'order'])
  })

  it('never offers the permission itself or one below it', () => {
    expect(codesOf(parentChoices(PERMISSIONS, PERMISSIONS[0]!))).toEqual(['order'])
  })

  it('keeps the current parent even when it is off', () => {
    const list = [fakePermission('old_group', null, false), fakePermission('child', 'old_group', false)]
    expect(codesOf(parentChoices(list, list[1]!))).toEqual(['old_group'])
  })
})

describe('permission codes', () => {
  it('are saved trimmed and in lower case', () => {
    expect(normalizePermissionCode(' Employee_View ')).toBe('employee_view')
  })

  it.each([
    ['  ', 'required'],
    ['a', 'tooShort'],
    ['employee view', 'badCharacters'],
    ['បុគ្គលិក', 'badCharacters'],
    ['Employee_View2', null]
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
