import type { PermissionStatusFilter } from '~/types/permission'

/**
 * Fixed data for Settings > Permissions: the rules of permission-api-design.md (4.3).
 * The server checks the same rules; the form checks them first so people see mistakes before saving.
 */

/** Code: letters, digits or '_', with single dots between words (employee.view). The server stores it in lower case. */
export const PERMISSION_CODE_PATTERN = /^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)*$/
export const PERMISSION_CODE_MIN_LENGTH = 2

/** Longest text the server accepts for each field. */
export const PERMISSION_MAX_LENGTH = {
  code: 50,
  description: 255
} as const

/** The status filter above the list. */
export const PERMISSION_STATUS_FILTERS: { value: PermissionStatusFilter, labelKey: string }[] = [
  { value: 'all', labelKey: 'permissions.filters.all' },
  { value: 'active', labelKey: 'permissions.filters.active' },
  { value: 'inactive', labelKey: 'permissions.filters.inactive' }
]
