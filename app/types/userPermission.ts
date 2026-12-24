/** User permission types, mirroring docs/features/04-organisation/user-permission-api-requests.md. */

/** A login that can get extra permissions (GET /user-accounts/options). */
export interface UserAccountSummary {
  id: number
  username: string
  fullName: string
  fullNameEn: string | null
  /** null = no role yet. */
  roleCode: string | null
}

/** What one user may do. All lists are sorted and hold active permissions only. */
export interface UserPermissionsResponse {
  /** The login's id, not the employee's. */
  userAccountId: number
  employeeId: number
  username: string
  fullName: string
  fullNameEn: string | null
  /** null = no role yet; then roleAllowedCodes is []. */
  roleCode: string | null
  /** true for ADMIN and OWNER: they always have everything. */
  allPermissions: boolean
  /** The user's own permissions: the only list that is ever sent back. */
  permissionCodes: string[]
  /** What the role gives, with everything in its groups. */
  roleAllowedCodes: string[]
  /** Everything the user may do: own and role together, with everything in the groups. */
  allowedCodes: string[]
}

/** Body of POST /user-permissions: the permissions to ADD; the user keeps the ones they have. */
export interface UserPermissionsCreateRequest {
  userAccountId: number
  permissionCodes: string[]
}

/** Body of PUT /user-permissions/{userAccountId}: the COMPLETE new list; a code left out is taken away. */
export interface UserPermissionsUpdateRequest {
  permissionCodes: string[]
}
