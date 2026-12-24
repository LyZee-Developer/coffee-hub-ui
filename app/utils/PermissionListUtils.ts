import { PERMISSION_CODE_MIN_LENGTH, PERMISSION_CODE_PATTERN, PERMISSION_MAX_LENGTH } from '~/constant/PermissionConstant'
import type { PermissionResponse, PermissionStatusFilter } from '~/types/permission'

/** Helpers for Settings > Permissions: checking a code, filtering the list, and the ticked codes of a role. */

/** Why a permission code is refused, or null when it is fine. The form turns it into a translated message. */
export type PermissionCodeProblem = 'required' | 'tooShort' | 'badCharacters'

/**
 * The code as the server saves it: no spaces around it, lower case.
 * @example normalizePermissionCode(' Employee.View ') // 'employee.view'
 */
export function normalizePermissionCode(code: string): string {
  return code.trim().toLowerCase()
}

/**
 * Checks a new permission's code (design 4.3). The input box already limits the length to the maximum.
 * @example permissionCodeProblem('employee..view') // 'badCharacters'
 */
export function permissionCodeProblem(code: string): PermissionCodeProblem | null {
  const normalized = normalizePermissionCode(code)
  if (normalized === '') return 'required'
  if (!PERMISSION_CODE_PATTERN.test(normalized) || normalized.length > PERMISSION_MAX_LENGTH.code) return 'badCharacters'
  if (normalized.length < PERMISSION_CODE_MIN_LENGTH) return 'tooShort'
  return null
}

/** Permissions that match the status and have the search text in their code or description (letter case ignored). */
export function filterPermissions(
  permissions: PermissionResponse[], searchText: string, status: PermissionStatusFilter
): PermissionResponse[] {
  const text = searchText.trim().toLowerCase()
  return permissions.filter((permission) => {
    if (status !== 'all' && permission.active !== (status === 'active')) return false
    return permission.code.includes(text) || permission.description.toLowerCase().includes(text)
  })
}

/**
 * Adds or removes codes and returns a new sorted list without repeats.
 * @example withPermissionCodes(['b'], ['a'], true) // ['a', 'b']
 */
export function withPermissionCodes(current: string[], codes: string[], isOn: boolean): string[] {
  const result = new Set(current)
  for (const code of codes) {
    if (isOn) result.add(code)
    else result.delete(code)
  }
  return [...result].sort()
}

/** True when both lists hold the same codes, in any order. */
export function hasSameCodes(first: string[], second: string[]): boolean {
  if (first.length !== second.length) return false
  const firstCodes = new Set(first)
  return second.every(code => firstCodes.has(code))
}
