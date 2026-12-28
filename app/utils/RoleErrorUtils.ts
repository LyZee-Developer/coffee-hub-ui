import type { Problem } from '~/types/problem'

/**
 * Turns a failed role request into what Settings > Roles shows. Pure: returns translation KEYS (i18n/locales/<code>/roles.json);
 * the component calls t(). The server's English `message` is never shown.
 * Codes: role-api-requests.md. Saving a role's permissions uses rolePermissionsErrorKey.
 */

/** The form fields the server may mark (same names as the JSON fields). */
const ROLE_FORM_FIELDS = ['code', 'name', 'nameEn', 'description'] as const

export type RoleFormField = typeof ROLE_FORM_FIELDS[number]

/** Where to show a save error: under fields, or in the banner above the form. */
export interface RoleSaveErrorKeys {
  fields: { name: RoleFormField, messageKey: string }[]
  bannerKey: string | null
}

/** Create / update failed. */
export function roleSaveErrorKeys(problem: Problem | null): RoleSaveErrorKeys {
  if (problem?.code === 'ROLE_CODE_TAKEN') {
    return { fields: [{ name: 'code', messageKey: 'roles.errors.codeTaken' }], bannerKey: null }
  }
  // ROLE_PROTECTED marks `code` when only the code is the problem; without a field the whole role is protected.
  if (problem?.code === 'ROLE_PROTECTED') {
    const isCodeProblem = problem.errors.some(error => error.field === 'code')
    return isCodeProblem
      ? { fields: [{ name: 'code', messageKey: 'roles.errors.codeBuiltIn' }], bannerKey: null }
      : { fields: [], bannerKey: 'roles.errors.protected' }
  }
  if (problem?.code === 'VALIDATION_FAILED') {
    const fields = problem.errors
      .map(error => error.field)
      .filter(isRoleFormField)
      .map(name => ({ name, messageKey: 'roles.errors.invalidField' }))
    return { fields, bannerKey: 'permissions.errors.checkFields' }
  }
  if (problem?.code === 'NOT_FOUND') return { fields: [], bannerKey: 'permissions.errors.roleNotFound' }
  // Network error, 5xx or a code this page doesn't expect.
  return { fields: [], bannerKey: 'permissions.errors.saveFailed' }
}

/** Deleting a role failed. */
export function roleDeleteErrorKey(problem: Problem | null): string {
  if (problem?.code === 'ROLE_IN_USE') return 'roles.errors.inUse'
  if (problem?.code === 'ROLE_PROTECTED') return 'roles.errors.protected'
  if (problem?.code === 'NOT_FOUND') return 'permissions.errors.roleNotFound'
  return 'roles.errors.deleteFailed'
}

function isRoleFormField(field: string): field is RoleFormField {
  return (ROLE_FORM_FIELDS as readonly string[]).includes(field)
}
