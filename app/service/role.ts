import type { RoleSummary } from '~/types/auth'
import type { RolePermissionsRequest, RolePermissionsResponse } from '~/types/permission'

/**
 * HTTP calls for /roles: the picker (Organisation management contract, 4.0b) and what a role may do
 * (permission-api-design.md, 4.6 and 4.7).
 * Stateless: no store, no navigation. On failure each function throws the FetchError from `useApi()`.
 */
export function useRoleService() {
  const api = useApi()

  /** The active roles sorted by code, for the role picker. Not paged. GET /roles/options */
  function options() {
    return api<RoleSummary[]>('/roles/options')
  }

  /** What the role may do. GET /roles/{id}/permissions */
  function getPermissions(roleId: number) {
    return api<RolePermissionsResponse>(`/roles/${roleId}/permissions`)
  }

  /** Replaces what the role may do: send the complete list. PUT /roles/{id}/permissions */
  function replacePermissions(roleId: number, permissionCodes: string[]) {
    const body: RolePermissionsRequest = { permissionCodes }
    return api<RolePermissionsResponse>(`/roles/${roleId}/permissions`, { method: 'PUT', body })
  }

  return {
    options,
    getPermissions,
    replacePermissions
  }
}
