import type { PageResponse } from '~/types/page'
import type { AppLocale } from '~/composables/useAppLocale'
import type { EmployeeFilterQuery, EmployeeListQuery, EmployeeRequest, EmployeeResponse, EmployeeStatusRequest } from '~/types/employee'

/**
 * HTTP calls for /employees (Organisation management contract, Phase 4). One function per endpoint the UI uses.
 * Stateless: no store, no navigation. On failure each function throws the FetchError from `useApi()`.
 * Call it inside store actions, not at module level.
 */
export function useEmployeeService() {
  const api = useApi()

  /** One page of employees, by employee code unless `sort` says otherwise. Filters left undefined are not sent. GET /employees */
  function list(query: EmployeeListQuery) {
    return api<PageResponse<EmployeeResponse>>('/employees', { query: { ...query, sort: query.sort ?? 'employeeCode,asc' } })
  }

  /** Every employee that matches the filters, as an Excel file with its values in `lang`. GET /employees/export */
  function exportExcel(query: EmployeeFilterQuery, lang: AppLocale) {
    return api<Blob>('/employees/export', { query: { ...query, lang }, responseType: 'blob' })
  }

  /** One employee. GET /employees/{id} */
  function get(id: number) {
    return api<EmployeeResponse>(`/employees/${id}`)
  }

  /** Creates an employee; it starts active, without a login. POST /employees (201) */
  function create(body: EmployeeRequest) {
    return api<EmployeeResponse>('/employees', { method: 'POST', body })
  }

  /** Replaces every field of an employee, branches included. PUT /employees/{id} */
  function update(id: number, body: EmployeeRequest) {
    return api<EmployeeResponse>(`/employees/${id}`, { method: 'PUT', body })
  }

  /** Turns an employee off (the app's "delete") or back on. PATCH /employees/{id}/status */
  function changeStatus(id: number, active: boolean) {
    const body: EmployeeStatusRequest = { active }
    return api<EmployeeResponse>(`/employees/${id}/status`, { method: 'PATCH', body })
  }

  return {
    list,
    exportExcel,
    get,
    create,
    update,
    changeStatus
  }
}
