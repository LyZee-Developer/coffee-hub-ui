import { describe, expect, it } from 'vitest'
import type { PermissionResponse } from '~/types/permission'
import type { UserAccountSummary, UserPermissionsResponse } from '~/types/userPermission'
import {
  accountsWithoutPermissions, filterUserPermissions, includedPermissionCodes, permissionDescription, userRoleLabel
} from '~/utils/UserPermissionUtils'

function fakeUser(userAccountId: number, username: string, fullName: string, fullNameEn: string | null): UserPermissionsResponse {
  return {
    userAccountId, employeeId: 1000 + userAccountId, username, fullName, fullNameEn, roleCode: 'CASHIER',
    allPermissions: false,
    permissionCodes: ['order.refund', 'report'],
    roleAllowedCodes: ['order.create'],
    allowedCodes: ['order.create', 'order.refund', 'report', 'report.view']
  }
}

const DARA = fakeUser(2, 'dara2026', 'ដារ៉ា', 'Dara')
const SOK = fakeUser(3, 'sok2026', 'សុខ', null)

describe('filterUserPermissions', () => {
  it('finds users by username or either name, ignoring letter case and spaces around the text', () => {
    expect(filterUserPermissions([DARA, SOK], ' DARA ')).toEqual([DARA])
    expect(filterUserPermissions([DARA, SOK], 'សុខ')).toEqual([SOK])
    expect(filterUserPermissions([DARA, SOK], '2026')).toEqual([DARA, SOK])
  })

  it('shows everyone without a search text and nobody when nothing matches', () => {
    expect(filterUserPermissions([DARA, SOK], ' ')).toEqual([DARA, SOK])
    expect(filterUserPermissions([DARA, SOK], 'nobody')).toEqual([])
  })
})

describe('accountsWithoutPermissions', () => {
  it('leaves out the accounts that are already in the list', () => {
    const accounts: UserAccountSummary[] = [DARA, SOK].map(user => ({
      id: user.userAccountId, username: user.username, fullName: user.fullName, fullNameEn: user.fullNameEn, roleCode: user.roleCode
    }))
    expect(accountsWithoutPermissions(accounts, [DARA]).map(account => account.id)).toEqual([3])
  })
})

describe('includedPermissionCodes', () => {
  it('is what the own groups give, without the own and role permissions', () => {
    expect(includedPermissionCodes(DARA)).toEqual(['report.view'])
  })
})

describe('userRoleLabel', () => {
  it('shows the name, the code of an unknown role, or the text for no role', () => {
    expect(userRoleLabel('CASHIER', { CASHIER: 'Cashier' }, 'No role yet')).toBe('Cashier')
    expect(userRoleLabel('OLD', { CASHIER: 'Cashier' }, 'No role yet')).toBe('OLD')
    expect(userRoleLabel(null, { CASHIER: 'Cashier' }, 'No role yet')).toBe('No role yet')
  })
})

describe('permissionDescription', () => {
  it('shows the description, or the code when the permission is unknown', () => {
    const permissions = [{ code: 'report', description: 'Reports' } as PermissionResponse]
    expect(permissionDescription('report', permissions)).toBe('Reports')
    expect(permissionDescription('gone', permissions)).toBe('gone')
  })
})
