import { describe, expect, it } from 'vitest'
import { canManageEmployees, hasAllBranchesAccess, hasAnyRole, isOwner } from '~/utils/PermissionUtils'

describe('isOwner / canManageEmployees / hasAllBranchesAccess', () => {
  it('is true for the owner only (Feature 2 contract 3)', () => {
    for (const check of [isOwner, canManageEmployees, hasAllBranchesAccess]) {
      expect(check('OWNER')).toBe(true)
      expect(check('MANAGER')).toBe(false)
      expect(check('CASHIER')).toBe(false)
    }
  })

  it('is false while the role is unknown (signed out or loading)', () => {
    expect(isOwner(null)).toBe(false)
    expect(canManageEmployees(undefined)).toBe(false)
  })
})

describe('hasAnyRole', () => {
  it('checks membership in the allowed list', () => {
    expect(hasAnyRole('MANAGER', ['OWNER', 'MANAGER'])).toBe(true)
    expect(hasAnyRole('CASHIER', ['OWNER', 'MANAGER'])).toBe(false)
    expect(hasAnyRole(null, ['OWNER'])).toBe(false)
    expect(hasAnyRole('OWNER', [])).toBe(false)
  })
})
