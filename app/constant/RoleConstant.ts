/**
 * Fixed data for Settings > Roles: the rules of role-api-requests.md (sections 3 and 4).
 * The server checks the same rules; the form checks them first so people see mistakes before saving.
 */

/** Code: letters, digits or '_'. The server stores it in UPPER case. */
export const ROLE_CODE_PATTERN = /^[A-Za-z0-9_]+$/
export const ROLE_CODE_MIN_LENGTH = 2

/** These roles always have every permission, and can't be changed or deleted once they exist. */
export const ROLE_CODES_WITH_ALL_PERMISSIONS = ['ADMIN', 'OWNER']

/** The code of these roles never changes, because the server's rules look for it. */
export const BUILT_IN_ROLE_CODES = [...ROLE_CODES_WITH_ALL_PERMISSIONS, 'MANAGER', 'CASHIER']

/** Longest text the server accepts for each field. */
export const ROLE_MAX_LENGTH = {
  code: 50,
  name: 80,
  nameEn: 80,
  description: 255
} as const
