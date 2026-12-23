import { PERMISSION_CODE_MIN_LENGTH, PERMISSION_CODE_PATTERN, PERMISSION_MAX_LENGTH } from '~/constant/PermissionConstant'
import type { PermissionResponse, PermissionStatusFilter } from '~/types/permission'

/** Helpers for the permission tree. The API sends a flat list; `parentCode` says what sits under what. */

/** One permission with the ones directly below it. */
export interface PermissionNode {
  permission: PermissionResponse
  children: PermissionNode[]
}

/** Why a permission code is refused, or null when it is fine. The form turns it into a translated message. */
export type PermissionCodeProblem = 'required' | 'tooShort' | 'badCharacters'

/**
 * The code as the server saves it: no spaces around it, lower case.
 * @example normalizePermissionCode(' Employee_View ') // 'employee_view'
 */
export function normalizePermissionCode(code: string): string {
  return code.trim().toLowerCase()
}

/**
 * Checks a new permission's code (design 4.3). The input box already limits the length to the maximum.
 * @example permissionCodeProblem('employee view') // 'badCharacters'
 */
export function permissionCodeProblem(code: string): PermissionCodeProblem | null {
  const normalized = normalizePermissionCode(code)
  if (normalized === '') return 'required'
  if (!PERMISSION_CODE_PATTERN.test(normalized) || normalized.length > PERMISSION_MAX_LENGTH.code) return 'badCharacters'
  if (normalized.length < PERMISSION_CODE_MIN_LENGTH) return 'tooShort'
  return null
}

/**
 * Turns the flat list into a tree, keeping the list's order. One whose parent is not in the list
 * goes to the top level, so nothing disappears.
 */
export function buildPermissionTree(permissions: PermissionResponse[]): PermissionNode[] {
  const nodes = new Map<string, PermissionNode>()
  for (const permission of permissions) nodes.set(permission.code, { permission, children: [] })

  const topLevel: PermissionNode[] = []
  for (const node of nodes.values()) {
    const parent = node.permission.parentCode === null ? undefined : nodes.get(node.permission.parentCode)
    if (parent) parent.children.push(node)
    else topLevel.push(node)
  }
  return topLevel
}

/**
 * Permissions that match the search text (in code or description) and the status, plus everything ABOVE them,
 * so a match is always shown in its place in the tree.
 */
export function filterPermissions(
  permissions: PermissionResponse[], searchText: string, status: PermissionStatusFilter
): PermissionResponse[] {
  const text = searchText.trim().toLowerCase()
  const byCode = new Map(permissions.map(permission => [permission.code, permission]))
  const shownCodes = new Set<string>()

  for (const permission of permissions) {
    if (!matchesFilter(permission, text, status)) continue
    let current: PermissionResponse | undefined = permission
    while (current && !shownCodes.has(current.code)) {
      shownCodes.add(current.code)
      current = current.parentCode === null ? undefined : byCode.get(current.parentCode)
    }
  }
  return permissions.filter(permission => shownCodes.has(permission.code))
}

/** The permission's own code and the codes of everything below it, at any level. */
export function codesFrom(permissions: PermissionResponse[], code: string): Set<string> {
  const result = new Set([code])
  // A Set also visits what is added while looping, so this goes down level by level.
  for (const parentCode of result) {
    for (const permission of permissions) {
      if (permission.parentCode === parentCode) result.add(permission.code)
    }
  }
  return result
}

/**
 * The parents a permission may get (design 4.4): switched on, and not itself or one below it.
 * Its current parent is always included, because the server accepts an unchanged parent even when that is off.
 */
export function parentChoices(permissions: PermissionResponse[], edited: PermissionResponse | null): PermissionResponse[] {
  if (!edited) return permissions.filter(permission => permission.active)
  const refusedCodes = codesFrom(permissions, edited.code)
  return permissions.filter(permission =>
    permission.code === edited.parentCode || (permission.active && !refusedCodes.has(permission.code)))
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

function matchesFilter(permission: PermissionResponse, text: string, status: PermissionStatusFilter): boolean {
  if (status !== 'all' && permission.active !== (status === 'active')) return false
  return permission.code.includes(text) || permission.description.toLowerCase().includes(text)
}
