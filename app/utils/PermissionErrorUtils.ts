import type { Problem } from '~/types/problem'

/**
 * Turns a failed permission request into what Settings > Permissions shows. Pure: returns translation KEYS
 * (i18n/locales/<code>/permissions.json); the component calls t(). The server's English `message` is never shown.
 * Codes: permission-api-design.md, "Error codes".
 */

/** Message for each form field the server may mark (same names as the JSON fields). */
const FIELD_MESSAGE_KEYS = {
  code: 'permissions.errors.codeInvalid',
  parentCode: 'permissions.errors.parentInvalid',
  description: 'permissions.errors.descriptionInvalid'
} as const

export type PermissionFormField = keyof typeof FIELD_MESSAGE_KEYS

/** Where to show a save error: under fields, or in the banner above the form. */
export interface PermissionSaveErrorKeys {
  fields: { name: PermissionFormField, messageKey: string }[]
  bannerKey: string | null
}

/** Create / update failed. */
export function permissionSaveErrorKeys(problem: Problem | null): PermissionSaveErrorKeys {
  if (problem?.code === 'PERMISSION_CODE_TAKEN') {
    return { fields: [{ name: 'code', messageKey: 'permissions.errors.codeTaken' }], bannerKey: null }
  }
  if (problem?.code === 'VALIDATION_FAILED') {
    const fields = problem.errors
      .map(error => error.field)
      .filter(isPermissionFormField)
      .map(name => ({ name, messageKey: FIELD_MESSAGE_KEYS[name] }))
    return { fields, bannerKey: 'permissions.errors.checkFields' }
  }
  if (problem?.code === 'NOT_FOUND') return { fields: [], bannerKey: 'permissions.errors.notFound' }
  // Network error, 5xx or a code this page doesn't expect.
  return { fields: [], bannerKey: 'permissions.errors.saveFailed' }
}

/** Switching a permission off or on failed. */
export function permissionStatusErrorKey(problem: Problem | null): string {
  if (problem?.code === 'PERMISSION_HAS_ACTIVE_CHILDREN') return 'permissions.errors.hasActiveChildren'
  if (problem?.code === 'PERMISSION_PARENT_INACTIVE') return 'permissions.errors.parentInactive'
  if (problem?.code === 'NOT_FOUND') return 'permissions.errors.notFound'
  return 'permissions.errors.statusFailed'
}

/** Saving what a role may do failed. */
export function rolePermissionsErrorKey(problem: Problem | null): string {
  if (problem?.code === 'ROLE_PROTECTED') return 'permissions.errors.roleProtected'
  if (problem?.code === 'VALIDATION_FAILED') return 'permissions.errors.rolePermissionOff'
  if (problem?.code === 'NOT_FOUND') return 'permissions.errors.roleNotFound'
  return 'permissions.errors.saveFailed'
}

function isPermissionFormField(field: string): field is PermissionFormField {
  return Object.hasOwn(FIELD_MESSAGE_KEYS, field)
}
