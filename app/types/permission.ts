/** Permission types, mirroring docs/features/04-organisation/permission-api-design.md (APPROVED 2026-12-24). */

/** Something a role may do. */
export interface PermissionResponse {
  /** Lower case, e.g. employee.view; can never change after creation. */
  code: string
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
  description: string
}

/** Body of PUT /permissions/{code}. */
export interface PermissionUpdateRequest {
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
  /** The permissions chosen for the role; active only, sorted. Send this list back when changing it. */
  permissionCodes: string[]
  /** What the role can really do: the chosen permissions plus everything in them. Never send this list back. */
  allowedCodes: string[]
}

/** Body of PUT /roles/{id}/permissions: the COMPLETE new list; a code left out is taken away. */
export interface RolePermissionsRequest {
  permissionCodes: string[]
}

/** What is in a permission (GET and PUT /permissions/{code}/items, permission-item-api-design.md). */
export interface PermissionItemsResponse {
  permissionCode: string
  /** Active permissions only, sorted; [] when nothing is selected. */
  itemCodes: string[]
}

/** Body of PUT /permissions/{code}/items: the COMPLETE new list; a code left out is taken out. */
export interface PermissionItemsRequest {
  itemCodes: string[]
}

/** The item codes of each permission, by the permission's code. */
export type PermissionItemCodes = Record<string, string[]>

/** A permission with at least one permission in it, as Settings > Permission groups shows it. */
export interface PermissionGroup {
  permission: PermissionResponse
  items: PermissionResponse[]
}

/** How the page filters the list. */
export type PermissionStatusFilter = 'all' | 'active' | 'inactive'
