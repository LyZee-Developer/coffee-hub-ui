import { describe, expect, it } from 'vitest'
import { branchSaveErrorKeys, branchStatusErrorKey } from '~/utils/BranchErrorUtils'
import type { Problem, ProblemCode } from '~/types/problem'

/** A fake error body as the API sends it. */
function problem(code: ProblemCode, errors: Problem['errors'] = []): Problem {
  return { status: 'error', message: 'Server text', timestamp: '2026-12-21T00:00:00Z', code, errors, data: null }
}

describe('branchSaveErrorKeys', () => {
  it('marks the code field when the code is taken', () => {
    expect(branchSaveErrorKeys(problem('BRANCH_CODE_TAKEN'))).toEqual({
      fields: [{ name: 'code', messageKey: 'branches.errors.codeTaken' }],
      bannerKey: null
    })
  })

  it('marks the name field when the Khmer name is taken', () => {
    expect(branchSaveErrorKeys(problem('BRANCH_NAME_TAKEN')).fields).toEqual([{ name: 'name', messageKey: 'branches.errors.nameTaken' }])
  })

  it('marks only known form fields on a validation error, with a banner', () => {
    const result = branchSaveErrorKeys(problem('VALIDATION_FAILED', [
      { field: 'phone', message: 'too long' },
      { field: 'somethingElse', message: 'x' }
    ]))
    expect(result.fields).toEqual([{ name: 'phone', messageKey: 'branches.errors.invalidField' }])
    expect(result.bannerKey).toBe('branches.errors.checkFields')
  })

  it('shows a general banner for network errors and unexpected codes', () => {
    expect(branchSaveErrorKeys(null)).toEqual({ fields: [], bannerKey: 'branches.errors.saveFailed' })
    expect(branchSaveErrorKeys(problem('INTERNAL_ERROR')).bannerKey).toBe('branches.errors.saveFailed')
  })
})

describe('branchStatusErrorKey', () => {
  it('explains that the last active branch cannot be turned off', () => {
    expect(branchStatusErrorKey(problem('LAST_ACTIVE_BRANCH'))).toBe('branches.errors.lastActive')
  })

  it('falls back to a general message for anything else', () => {
    expect(branchStatusErrorKey(null)).toBe('branches.errors.statusFailed')
  })
})
