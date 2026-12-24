import type { PermissionResponse } from '~/types/permission'
import type { UserAccountSummary, UserPermissionsResponse } from '~/types/userPermission'

/** Helpers for Settings > User permissions. */

/** Users with the search text in the username or either name (letter case ignored), like `q` of the API. */
export function filterUserPermissions(users: UserPermissionsResponse[], searchText: string): UserPermissionsResponse[] {
  const text = searchText.trim().toLowerCase()
  return users.filter(user => [user.username, user.fullName, user.fullNameEn ?? '']
    .some(value => value.toLowerCase().includes(text)))
}

/** The accounts that are not in the list yet; a user in the list is changed with the Edit button. */
export function accountsWithoutPermissions(
  accounts: UserAccountSummary[], users: UserPermissionsResponse[]
): UserAccountSummary[] {
  const listedIds = new Set(users.map(user => user.userAccountId))
  return accounts.filter(account => !listedIds.has(account.id))
}

/**
 * What the user gets only because it is in one of their own permission groups.
 * @example own `report` contains `report.view` -> ['report.view']
 */
export function includedPermissionCodes(user: UserPermissionsResponse): string[] {
  const knownCodes = new Set([...user.permissionCodes, ...user.roleAllowedCodes])
  return user.allowedCodes.filter(code => !knownCodes.has(code))
}

/** The role's name, its code when the name is unknown (a switched-off role), or `noRoleText` without a role. */
export function userRoleLabel(roleCode: string | null, roleNames: Record<string, string>, noRoleText: string): string {
  if (roleCode === null) return noRoleText
  return roleNames[roleCode] ?? roleCode
}

/** The text people see for a permission code; the code itself when the permission is not in the list. */
export function permissionDescription(code: string, permissions: PermissionResponse[]): string {
  return permissions.find(permission => permission.code === code)?.description ?? code
}
