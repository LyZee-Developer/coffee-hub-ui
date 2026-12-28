import { describe, expect, it } from 'vitest'
import type { RoleSummary } from '~/types/auth'
import type { Problem, ProblemCode } from '~/types/problem'
import { roleDeleteErrorKey, roleSaveErrorKeys } from '~/utils/RoleErrorUtils'
import { filterRoles, includedRoleCodes, roleCodeProblem } from '~/utils/RoleUtils'

const CASHIER: RoleSummary = { id: 3, code: 'CASHIER', name: 'អ្នកគិតលុយ', nameEn: 'Cash desk' }
const BARISTA: RoleSummary = { id: 4, code: 'BARISTA', name: 'អ្នកឆុងកាហ្វេ', nameEn: null }

/** A fake error body as the API sends it. */
function problem(code: ProblemCode, fields: string[] = []): Problem {
  const errors = fields.map(field => ({ field, message: 'server text' }))
  return { status: 'error', message: 'Server text', timestamp: '2026-12-26T00:00:00Z', code, errors, data: null }
}

describe('roleCodeProblem', () => {
  it('accepts letters, digits and _, also in lower case and with spaces around', () => {
    expect(roleCodeProblem('SHIFT_LEAD_2')).toBeNull()
    expect(roleCodeProblem(' barista ')).toBeNull()
  })

  it('says why a code is refused', () => {
    expect(roleCodeProblem('  ')).toBe('required')
    expect(roleCodeProblem('A')).toBe('tooShort')
    expect(roleCodeProblem('SHIFT LEAD')).toBe('badCharacters')
    expect(roleCodeProblem('តួនាទី')).toBe('badCharacters')
  })
})

describe('filterRoles', () => {
  it('finds text in the code and both names, whatever the letter case', () => {
    expect(filterRoles([CASHIER, BARISTA], 'bari')).toEqual([BARISTA])
    expect(filterRoles([CASHIER, BARISTA], 'cash DESK')).toEqual([CASHIER])
    expect(filterRoles([CASHIER, BARISTA], 'ឆុង')).toEqual([BARISTA])
    expect(filterRoles([CASHIER, BARISTA], ' ')).toEqual([CASHIER, BARISTA])
  })
})

describe('includedRoleCodes', () => {
  it('lists only what comes along with a chosen group', () => {
    const permissions = {
      roleId: 3,
      roleCode: 'CASHIER',
      allPermissions: false,
      permissionCodes: ['report'],
      allowedCodes: ['report', 'report.export', 'report.view']
    }
    expect(includedRoleCodes(permissions)).toEqual(['report.export', 'report.view'])
  })
})

describe('roleSaveErrorKeys', () => {
  it('marks the code field when the code is taken', () => {
    expect(roleSaveErrorKeys(problem('ROLE_CODE_TAKEN'))).toEqual({
      fields: [{ name: 'code', messageKey: 'roles.errors.codeTaken' }],
      bannerKey: null
    })
  })

  it('marks only fields the form has', () => {
    expect(roleSaveErrorKeys(problem('VALIDATION_FAILED', ['name', 'other'])).fields)
      .toEqual([{ name: 'name', messageKey: 'roles.errors.invalidField' }])
  })

  it('tells a built-in code apart from a protected role', () => {
    expect(roleSaveErrorKeys(problem('ROLE_PROTECTED', ['code']))).toEqual({
      fields: [{ name: 'code', messageKey: 'roles.errors.codeBuiltIn' }],
      bannerKey: null
    })
    expect(roleSaveErrorKeys(problem('ROLE_PROTECTED'))).toEqual({ fields: [], bannerKey: 'roles.errors.protected' })
  })

  it('says so when the role is gone', () => {
    expect(roleSaveErrorKeys(problem('NOT_FOUND')).bannerKey).toBe('permissions.errors.roleNotFound')
  })

  it('falls back to "couldn\'t save" for a network error', () => {
    expect(roleSaveErrorKeys(null).bannerKey).toBe('permissions.errors.saveFailed')
  })
})

describe('roleDeleteErrorKey', () => {
  it('explains why a role stays', () => {
    expect(roleDeleteErrorKey(problem('ROLE_IN_USE'))).toBe('roles.errors.inUse')
    expect(roleDeleteErrorKey(problem('ROLE_PROTECTED'))).toBe('roles.errors.protected')
    expect(roleDeleteErrorKey(problem('NOT_FOUND'))).toBe('permissions.errors.roleNotFound')
    expect(roleDeleteErrorKey(null)).toBe('roles.errors.deleteFailed')
  })
})
