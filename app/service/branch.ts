import type { PageResponse } from '~/types/page'
import type { BranchListQuery, BranchRequest, BranchResponse, BranchStatusRequest } from '~/types/branch'

/**
 * HTTP calls for /branches (Organisation management contract, Phase 2). One function per endpoint.
 * Stateless: no store, no navigation. On failure each function throws the FetchError from `useApi()`.
 * Call it inside store actions, not at module level.
 */
export function useBranchService() {
  const api = useApi()

  /** One page of branches sorted by code; `query.active` limits it to active or turned-off ones. GET /branches */
  function list(query: BranchListQuery) {
    return api<PageResponse<BranchResponse>>('/branches', { query: { ...query, sort: 'code,asc' } })
  }

  /** Creates a branch; it starts active. POST /branches (201) */
  function create(body: BranchRequest) {
    return api<BranchResponse>('/branches', { method: 'POST', body })
  }

  /** Saves changes to a branch. PUT /branches/{id} */
  function update(id: number, body: BranchRequest) {
    return api<BranchResponse>(`/branches/${id}`, { method: 'PUT', body })
  }

  /** Turns a branch off (the app's "delete") or back on. PATCH /branches/{id}/status */
  function changeStatus(id: number, active: boolean) {
    const body: BranchStatusRequest = { active }
    return api<BranchResponse>(`/branches/${id}/status`, { method: 'PATCH', body })
  }

  return {
    list,
    create,
    update,
    changeStatus
  }
}
