import { ROLE_CODE_MIN_LENGTH, ROLE_CODE_PATTERN } from '~/constant/RoleConstant'
import type { RoleSummary } from '~/types/auth'
import type { RolePermissionsResponse } from '~/types/permission'

/** Helpers for Settings > Roles. */

/** Why a role code is refused, or null when it is fine. The form turns it into a translated message. */
export type RoleCodeProblem = 'required' | 'tooShort' | 'badCharacters'

/**
 * Checks a new role's code (contract 3.4). The input box already limits the length to the maximum.
 * @example roleCodeProblem('SHIFT LEAD') // 'badCharacters'
 */
export function roleCodeProblem(code: string): RoleCodeProblem | null {
  const trimmed = code.trim()
  if (trimmed === '') return 'required'
  if (!ROLE_CODE_PATTERN.test(trimmed)) return 'badCharacters'
  if (trimmed.length < ROLE_CODE_MIN_LENGTH) return 'tooShort'
  return null
}

/** Roles with the search text in the code or either name (letter case ignored). */
export function filterRoles<T extends RoleSummary>(roles: T[], searchText: string): T[] {
  const text = searchText.trim().toLowerCase()
  return roles.filter(role => [role.code, role.name, role.nameEn ?? '']
    .some(value => value.toLowerCase().includes(text)))
}

/**
 * What the role gets only because it is in one of its chosen permission groups.
 * @example chosen `report` contains `report.view` -> ['report.view']
 */
export function includedRoleCodes(permissions: RolePermissionsResponse): string[] {
  return permissions.allowedCodes.filter(code => !permissions.permissionCodes.includes(code))
}
