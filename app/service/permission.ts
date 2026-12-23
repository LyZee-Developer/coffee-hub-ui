import type {
  PermissionCreateRequest, PermissionResponse, PermissionStatusRequest, PermissionUpdateRequest
} from '~/types/permission'

/**
 * HTTP calls for /permissions (permission-api-design.md, section 4). One function per endpoint.
 * Stateless: no store, no navigation. On failure each function throws the FetchError from `useApi()`.
 */
export function usePermissionService() {
  const api = useApi()

  /** Every permission, on and off, sorted by code. Flat and not paged. GET /permissions */
  function list() {
    return api<PermissionResponse[]>('/permissions')
  }

  /** Creates a permission; it starts switched on. POST /permissions (201) */
  function create(body: PermissionCreateRequest) {
    return api<PermissionResponse>('/permissions', { method: 'POST', body })
  }

  /** Changes the parent and the description. PUT /permissions/{code} */
  function update(code: string, body: PermissionUpdateRequest) {
    return api<PermissionResponse>(`/permissions/${code}`, { method: 'PUT', body })
  }

  /** Switches a permission off (the app's "delete") or back on. PATCH /permissions/{code}/status */
  function changeStatus(code: string, active: boolean) {
    const body: PermissionStatusRequest = { active }
    return api<PermissionResponse>(`/permissions/${code}/status`, { method: 'PATCH', body })
  }

  return {
    list,
    create,
    update,
    changeStatus
  }
}
