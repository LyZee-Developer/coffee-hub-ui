import type { RoleSummary } from './auth'
import type { RolePermissionsResponse } from './permission'

/** Role types for Settings > Roles (role-api-requests.md). */

/** Body of POST /roles and PUT /roles/{id}. The server saves the code in UPPER case. PUT replaces every field. */
export interface RoleRequest {
  code: string
  name: string
  nameEn: string | null
  description: string | null
}

/** One role with all its fields; only create and update return it. */
export interface RoleResponse extends RoleSummary {
  description: string | null
  active: boolean
  createdAt: string
  createdBy: string | null
  updatedAt: string | null
  updatedBy: string | null
}

/** A role together with what it may do, as the Roles screen shows it. */
export interface RoleWithPermissions extends RoleSummary {
  permissions: RolePermissionsResponse
}
