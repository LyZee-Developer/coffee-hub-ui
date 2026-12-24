import type {
  PermissionCreateRequest, PermissionItemsRequest, PermissionItemsResponse, PermissionResponse,
  PermissionStatusRequest, PermissionUpdateRequest
} from '~/types/permission'

/**
 * HTTP calls for /permissions (permission-api-design.md section 4, permission-item-api-design.md section 3).
 * One function per endpoint.
 * Stateless: no store, no navigation. On failure each function throws the FetchError from `useApi()`.
 */
export function usePermissionService() {
  const api = useApi()

  /** The permissions that are on, or the ones that are off, sorted by code. Not paged. GET /permissions?active= */
  function list(active: boolean) {
    return api<PermissionResponse[]>('/permissions', { query: { active } })
  }

  /** Creates a permission; it starts switched on. POST /permissions (201) */
  function create(body: PermissionCreateRequest) {
    return api<PermissionResponse>('/permissions', { method: 'POST', body })
  }

  /** Changes the description. PUT /permissions/{code} */
  function update(code: string, body: PermissionUpdateRequest) {
    return api<PermissionResponse>(`/permissions/${code}`, { method: 'PUT', body })
  }

  /** Switches a permission off (the app's "delete") or back on. PATCH /permissions/{code}/status */
  function changeStatus(code: string, active: boolean) {
    const body: PermissionStatusRequest = { active }
    return api<PermissionResponse>(`/permissions/${code}/status`, { method: 'PATCH', body })
  }

  /** What is in a permission. GET /permissions/{code}/items */
  function getItems(code: string) {
    return api<PermissionItemsResponse>(`/permissions/${code}/items`)
  }

  /** Replaces what is in a permission with this complete list. PUT /permissions/{code}/items */
  function replaceItems(code: string, itemCodes: string[]) {
    const body: PermissionItemsRequest = { itemCodes }
    return api<PermissionItemsResponse>(`/permissions/${code}/items`, { method: 'PUT', body })
  }

  return {
    list,
    create,
    update,
    changeStatus,
    getItems,
    replaceItems
  }
}
