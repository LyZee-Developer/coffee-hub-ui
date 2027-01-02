import type { CategoryListQuery, CategoryRequest, CategoryResponse, CategoryStatusRequest } from '~/types/category'
import type { PageResponse } from '~/types/page'

/**
 * HTTP calls for /categories (docs/features/05-menu/category-api-requests.md). One function per endpoint the UI uses.
 * Stateless: no store, no navigation. On failure each function throws the FetchError from `useApi()`.
 * Call it inside store actions, not at module level.
 */
export function useCategoryService() {
  const api = useApi()

  /** One page of categories in menu order. GET /categories */
  function list(query: CategoryListQuery) {
    return api<PageResponse<CategoryResponse>>('/categories', { query: { ...query, sort: 'sortOrder,asc' } })
  }

  /** Creates a category; it starts active. POST /categories (201) */
  function create(body: CategoryRequest) {
    return api<CategoryResponse>('/categories', { method: 'POST', body })
  }

  /** Replaces every field of a category. PUT /categories/{id} */
  function update(id: number, body: CategoryRequest) {
    return api<CategoryResponse>(`/categories/${id}`, { method: 'PUT', body })
  }

  /** Turns a category off (the app's "delete") or back on. PATCH /categories/{id}/status */
  function changeStatus(id: number, active: boolean) {
    const body: CategoryStatusRequest = { active }
    return api<CategoryResponse>(`/categories/${id}/status`, { method: 'PATCH', body })
  }

  return {
    list,
    create,
    update,
    changeStatus
  }
}
