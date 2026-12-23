/** Permission types, mirroring docs/features/04-organisation/permission-api-design.md (APPROVED 2026-12-24). */

/** Something a role may do. The list is flat; `parentCode` says which permission it sits under. */
export interface PermissionResponse {
  /** Lower case; can never change after creation. */
  code: string
  /** null = top level. */
  parentCode: string | null
  /** The text people see. */
  description: string
  active: boolean
  createdAt: string
  createdBy: string | null
  updatedAt: string | null
  updatedBy: string | null
}

/** Body of POST /permissions. */
export interface PermissionCreateRequest {
  code: string
  parentCode: string | null
  description: string
}

/** Body of PUT /permissions/{code}. A null `parentCode` MOVES it to the top level, so always send the current one. */
export interface PermissionUpdateRequest {
  parentCode: string | null
  description: string
}

/** Body of PATCH /permissions/{code}/status. */
export interface PermissionStatusRequest {
  active: boolean
}

/** What a role may do (GET and PUT /roles/{id}/permissions). */
export interface RolePermissionsResponse {
  roleId: number
  roleCode: string
  /** true for ADMIN and OWNER: they always have everything, so their list is read-only. */
  allPermissions: boolean
  /** Active permissions only, sorted. */
  permissionCodes: string[]
}

/** Body of PUT /roles/{id}/permissions: the COMPLETE new list; a code left out is taken away. */
export interface RolePermissionsRequest {
  permissionCodes: string[]
}

/** How the page filters the list. Done in the browser, because the API's `q` can return a child without its parent. */
export type PermissionStatusFilter = 'all' | 'active' | 'inactive'
