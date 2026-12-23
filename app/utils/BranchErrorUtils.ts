import type { Problem } from '~/types/problem'

/**
 * Turns a failed branch request into what the Branch page shows. Pure: returns translation KEYS
 * (i18n/locales/<code>/branches.json); the page calls t(). The server's English `message` is never shown.
 * Codes: Organisation management contract, "New error codes" and Phase 2.
 */

/** The form fields the server may mark (same names as the JSON fields). */
const BRANCH_FORM_FIELDS = ['code', 'name', 'nameEn', 'phone', 'address', 'city'] as const

export type BranchFormField = typeof BRANCH_FORM_FIELDS[number]

/** Where to show a save error: under fields, or in the banner above the form. */
export interface BranchSaveErrorKeys {
  fields: { name: BranchFormField, messageKey: string }[]
  bannerKey: string | null
}

/**
 * Create / update failed. 409 "taken" and 400 field errors go under their fields; anything else is a banner.
 * @example branchSaveErrorKeys({ code: 'BRANCH_CODE_TAKEN', ... }) // { fields: [{ name: 'code', messageKey: 'branches.errors.codeTaken' }], bannerKey: null }
 */
export function branchSaveErrorKeys(problem: Problem | null): BranchSaveErrorKeys {
  if (problem?.code === 'BRANCH_CODE_TAKEN') {
    return { fields: [{ name: 'code', messageKey: 'branches.errors.codeTaken' }], bannerKey: null }
  }
  if (problem?.code === 'BRANCH_NAME_TAKEN') {
    return { fields: [{ name: 'name', messageKey: 'branches.errors.nameTaken' }], bannerKey: null }
  }
  if (problem?.code === 'VALIDATION_FAILED') {
    const fields = problem.errors
      .map(error => error.field)
      .filter(isBranchFormField)
      .map(name => ({ name, messageKey: 'branches.errors.invalidField' }))
    return { fields, bannerKey: 'branches.errors.checkFields' }
  }
  if (problem?.code === 'NOT_FOUND') {
    return { fields: [], bannerKey: 'branches.errors.notFound' }
  }
  // Network error, 5xx or a code this page doesn't expect.
  return { fields: [], bannerKey: 'branches.errors.saveFailed' }
}

/**
 * Turning a branch off or on failed.
 * @example branchStatusErrorKey({ code: 'LAST_ACTIVE_BRANCH', ... }) // 'branches.errors.lastActive'
 */
export function branchStatusErrorKey(problem: Problem | null): string {
  if (problem?.code === 'LAST_ACTIVE_BRANCH') return 'branches.errors.lastActive'
  if (problem?.code === 'NOT_FOUND') return 'branches.errors.notFound'
  return 'branches.errors.statusFailed'
}

function isBranchFormField(field: string): field is BranchFormField {
  return (BRANCH_FORM_FIELDS as readonly string[]).includes(field)
}
