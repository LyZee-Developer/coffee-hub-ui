import { describe, expect, it } from 'vitest'
import { canOpenOwnerPages, hasAllBranchesAccess, hasAnyRole, isOwner } from '~/utils/PermissionUtils'

describe('isOwner / hasAllBranchesAccess', () => {
  it('is true for the owner only (role code OWNER, Organisation contract)', () => {
    for (const check of [isOwner, hasAllBranchesAccess]) {
      expect(check('OWNER')).toBe(true)
      expect(check('MANAGER')).toBe(false)
      expect(check('CASHIER')).toBe(false)
    }
  })

  it('is false while the role is unknown (signed out or loading)', () => {
    expect(isOwner(null)).toBe(false)
    expect(hasAllBranchesAccess(undefined)).toBe(false)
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

describe('canOpenOwnerPages', () => {
  it('lets every role open the owner pages while role checks are paused', () => {
    expect(canOpenOwnerPages('OWNER')).toBe(true)
    expect(canOpenOwnerPages('ADMIN')).toBe(true)
    expect(canOpenOwnerPages('CASHIER')).toBe(true)
  })
})
