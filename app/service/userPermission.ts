import type {
  UserPermissionsCreateRequest, UserPermissionsResponse, UserPermissionsUpdateRequest
} from '~/types/userPermission'

/**
 * HTTP calls for /user-permissions (user-permission-api-requests.md). One function per endpoint.
 * Stateless: no store, no navigation. On failure each function throws the FetchError from `useApi()`.
 */
export function useUserPermissionService() {
  const api = useApi()

  /** The users with at least one permission of their own, sorted by username. Not paged. GET /user-permissions */
  function list() {
    return api<UserPermissionsResponse[]>('/user-permissions')
  }

  /** What one user may do; works for every login. GET /user-permissions/{userAccountId} */
  function getOne(userAccountId: number) {
    return api<UserPermissionsResponse>(`/user-permissions/${userAccountId}`)
  }

  /** Adds permissions to a user. POST /user-permissions (201) */
  function create(body: UserPermissionsCreateRequest) {
    return api<UserPermissionsResponse>('/user-permissions', { method: 'POST', body })
  }

  /** Replaces the user's own permissions with this complete list. PUT /user-permissions/{userAccountId} */
  function replace(userAccountId: number, permissionCodes: string[]) {
    const body: UserPermissionsUpdateRequest = { permissionCodes }
    return api<UserPermissionsResponse>(`/user-permissions/${userAccountId}`, { method: 'PUT', body })
  }

  return {
    list,
    getOne,
    create,
    replace
  }
}
