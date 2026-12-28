import type { RoleSummary } from '~/types/auth'
import type { RolePermissionsRequest, RolePermissionsResponse } from '~/types/permission'
import type { RoleRequest, RoleResponse } from '~/types/role'

/**
 * HTTP calls for /roles (role-api-requests.md): the active roles, create / update / delete, and what a role may do.
 * Stateless: no store, no navigation. On failure each function throws the FetchError from `useApi()`.
 */
export function useRoleService() {
  const api = useApi()

  /** The active roles sorted by code, for the role picker. Not paged. GET /roles/options */
  function options() {
    return api<RoleSummary[]>('/roles/options')
  }

  /** Creates a role; it starts without permissions. POST /roles (201) */
  function create(body: RoleRequest) {
    return api<RoleResponse>('/roles', { method: 'POST', body })
  }

  /** Saves changes to a role; every field is replaced. PUT /roles/{id} */
  function update(id: number, body: RoleRequest) {
    return api<RoleResponse>(`/roles/${id}`, { method: 'PUT', body })
  }

  /** Deletes a role: the server switches it off and keeps the row. DELETE /roles/{id} */
  function remove(id: number) {
    return api<null>(`/roles/${id}`, { method: 'DELETE' })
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
    create,
    update,
    remove,
    getPermissions,
    replacePermissions
  }
}
