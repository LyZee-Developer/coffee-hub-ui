import type { Problem } from '~/types/problem'

/**
 * Turns a failed permission request into what Settings > Permissions shows. Pure: returns translation KEYS
 * (i18n/locales/<code>/permissions.json, permissionGroups.json and userPermissions.json); the component calls t(). The server's English `message` is never shown.
 * Codes: permission-api-design.md, "Error codes".
 */

/** Message for each form field the server may mark (same names as the JSON fields). */
const FIELD_MESSAGE_KEYS = {
  code: 'permissions.errors.codeInvalid',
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

/** Saving what is in a permission group failed. A switched-off permission and a circle have the same server code. */
export function permissionGroupErrorKey(problem: Problem | null): string {
  if (problem?.code === 'VALIDATION_FAILED') return 'permissionGroups.errors.itemsRefused'
  if (problem?.code === 'NOT_FOUND') return 'permissions.errors.notFound'
  return 'permissions.errors.saveFailed'
}

/** Giving a user permissions, or changing them, failed. The form has two fields, so the field says which one is wrong. */
export function userPermissionsErrorKey(problem: Problem | null): string {
  if (problem?.code === 'ROLE_PROTECTED') return 'userPermissions.errors.roleProtected'
  if (problem?.code === 'NOT_FOUND') return 'userPermissions.errors.userGone'
  if (problem?.code === 'VALIDATION_FAILED') {
    const isUserWrong = problem.errors.some(error => error.field === 'userAccountId')
    return isUserWrong ? 'userPermissions.errors.userGone' : 'permissions.errors.rolePermissionOff'
  }
  return 'permissions.errors.saveFailed'
}

function isPermissionFormField(field: string): field is PermissionFormField {
  return Object.hasOwn(FIELD_MESSAGE_KEYS, field)
}
