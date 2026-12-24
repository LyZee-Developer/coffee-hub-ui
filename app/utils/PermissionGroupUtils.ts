import { filterPermissions } from '~/utils/PermissionListUtils'
import type { PermissionGroup, PermissionItemCodes, PermissionResponse } from '~/types/permission'

/** Helpers for Settings > Permission groups. A group is a permission that has at least one permission in it. */

/**
 * The permissions that have others in them, each with its items, in the order of `permissions`.
 * `permissions` holds the active ones, so an item missing there is skipped.
 */
export function buildPermissionGroups(
  permissions: PermissionResponse[], itemCodesByCode: PermissionItemCodes
): PermissionGroup[] {
  return permissions
    .map((permission) => {
      const itemCodes = itemCodesByCode[permission.code] ?? []
      return { permission, items: permissions.filter(item => itemCodes.includes(item.code)) }
    })
    .filter(group => group.items.length > 0)
}

/** Groups with the search text in the code or description of the group or of a permission in it. */
export function filterPermissionGroups(groups: PermissionGroup[], searchText: string): PermissionGroup[] {
  return groups.filter(group => filterPermissions([group.permission, ...group.items], searchText, 'all').length > 0)
}

/**
 * The permissions that already have `code` in them, directly or through another one.
 * They can't go into `code`: that would make a circle, which the server refuses (item design 3.2).
 * @example permissionsContaining('c', { a: ['b'], b: ['c'] }) // ['a', 'b']
 */
export function permissionsContaining(code: string, itemCodesByCode: PermissionItemCodes): string[] {
  const found = new Set<string>()
  const codesToCheck = [code]
  while (codesToCheck.length > 0) {
    const itemCode = codesToCheck.pop() as string
    for (const [groupCode, itemCodes] of Object.entries(itemCodesByCode)) {
      if (!itemCodes.includes(itemCode) || found.has(groupCode)) continue
      found.add(groupCode)
      codesToCheck.push(groupCode)
    }
  }
  return [...found].sort()
}
