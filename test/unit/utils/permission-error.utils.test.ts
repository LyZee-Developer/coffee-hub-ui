import { describe, expect, it } from 'vitest'
import type { Problem, ProblemCode } from '~/types/problem'
import { permissionSaveErrorKeys, permissionStatusErrorKey, rolePermissionsErrorKey } from '~/utils/PermissionErrorUtils'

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
    const keys = permissionSaveErrorKeys(problemWith('VALIDATION_FAILED', ['parentCode', 'toString']))
    expect(keys.fields).toEqual([{ name: 'parentCode', messageKey: 'permissions.errors.parentInvalid' }])
  })

  it('shows a banner for a network error', () => {
    expect(permissionSaveErrorKeys(null).bannerKey).toBe('permissions.errors.saveFailed')
  })
})

describe('permissionStatusErrorKey', () => {
  it('explains the order of switching parents and children', () => {
    expect(permissionStatusErrorKey(problemWith('PERMISSION_HAS_ACTIVE_CHILDREN'))).toBe('permissions.errors.hasActiveChildren')
    expect(permissionStatusErrorKey(problemWith('PERMISSION_PARENT_INACTIVE'))).toBe('permissions.errors.parentInactive')
  })
})

describe('rolePermissionsErrorKey', () => {
  it('says that ADMIN and OWNER cannot be changed', () => {
    expect(rolePermissionsErrorKey(problemWith('ROLE_PROTECTED'))).toBe('permissions.errors.roleProtected')
  })
})
