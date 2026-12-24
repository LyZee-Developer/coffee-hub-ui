import { describe, expect, it } from 'vitest'
import type { Problem, ProblemCode } from '~/types/problem'
import {
  permissionGroupErrorKey, permissionSaveErrorKeys, permissionStatusErrorKey,
  rolePermissionsErrorKey, userPermissionsErrorKey
} from '~/utils/PermissionErrorUtils'

/** A fake failed answer with the given code and marked fields. */
function problemWith(code: ProblemCode, fields: string[] = []): Problem {
  const errors = fields.map(field => ({ field, message: 'fake' }))
  return { status: 'error', message: 'fake', timestamp: '2026-12-24T00:00:00Z', code, errors, data: null }
}

describe('permissionSaveErrorKeys', () => {
  it('marks the code when it is taken', () => {
    expect(permissionSaveErrorKeys(problemWith('PERMISSION_CODE_TAKEN'))).toEqual({
      fields: [{ name: 'code', messageKey: 'permissions.errors.codeTaken' }], bannerKey: null
    })
  })

  it('marks the fields the server names and ignores unknown ones', () => {
    const keys = permissionSaveErrorKeys(problemWith('VALIDATION_FAILED', ['description', 'toString']))
    expect(keys.fields).toEqual([{ name: 'description', messageKey: 'permissions.errors.descriptionInvalid' }])
  })

  it('shows a banner for a network error', () => {
    expect(permissionSaveErrorKeys(null).bannerKey).toBe('permissions.errors.saveFailed')
  })
})

describe('permissionStatusErrorKey', () => {
  it('says when the permission is gone, and has a general message for the rest', () => {
    expect(permissionStatusErrorKey(problemWith('NOT_FOUND'))).toBe('permissions.errors.notFound')
    expect(permissionStatusErrorKey(null)).toBe('permissions.errors.statusFailed')
  })
})

describe('rolePermissionsErrorKey', () => {
  it('says that ADMIN and OWNER cannot be changed', () => {
    expect(rolePermissionsErrorKey(problemWith('ROLE_PROTECTED'))).toBe('permissions.errors.roleProtected')
  })
})

describe('permissionGroupErrorKey', () => {
  it('explains refused items, a missing permission and a network error', () => {
    expect(permissionGroupErrorKey(problemWith('VALIDATION_FAILED', ['itemCodes']))).toBe('permissionGroups.errors.itemsRefused')
    expect(permissionGroupErrorKey(problemWith('NOT_FOUND'))).toBe('permissions.errors.notFound')
    expect(permissionGroupErrorKey(null)).toBe('permissions.errors.saveFailed')
  })
})

describe('userPermissionsErrorKey', () => {
  it('tells a missing user from a switched-off permission', () => {
    expect(userPermissionsErrorKey(problemWith('VALIDATION_FAILED', ['userAccountId']))).toBe('userPermissions.errors.userGone')
    expect(userPermissionsErrorKey(problemWith('VALIDATION_FAILED', ['permissionCodes']))).toBe('permissions.errors.rolePermissionOff')
    expect(userPermissionsErrorKey(problemWith('NOT_FOUND'))).toBe('userPermissions.errors.userGone')
  })

  it('explains an owner or admin and a network error', () => {
    expect(userPermissionsErrorKey(problemWith('ROLE_PROTECTED'))).toBe('userPermissions.errors.roleProtected')
    expect(userPermissionsErrorKey(null)).toBe('permissions.errors.saveFailed')
  })
})
