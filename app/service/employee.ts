import type {
  CreateEmployeeRequest,
  EmployeeListQuery,
  EmployeeResponse,
  EmployeeStatusRequest,
  LoginStatusRequest,
  PageResponse,
  PasswordResetRequest,
  UpdateEmployeeRequest
} from '~/types/employee'

/**
 * HTTP calls for /employees/** (Feature 2 api-contract section 3; every endpoint is OWNER only).
 * One function per action. Stateless: no store, no navigation.
 * On failure each function throws the FetchError from `useApi()`; the store decides what to do with it.
 * Call it inside store actions, not at module level.
 */
export function useEmployeeService() {
  const api = useApi()

  /** Loads one page of employees, filtered and sorted. GET /employees (contract 3.2) */
  function getEmployees(query: EmployeeListQuery) {
    return api<PageResponse<EmployeeResponse>>('/employees', { query })
  }

  /** Adds a manager or cashier with a temporary password. POST /employees (contract 3.4) */
  function createEmployee(request: CreateEmployeeRequest) {
    return api<EmployeeResponse>('/employees', { method: 'POST', body: request })
  }

  /** Saves name, email, phone, role and branches. PUT /employees/{id} (contract 3.5) */
  function updateEmployee(id: number, request: UpdateEmployeeRequest) {
    return api<EmployeeResponse>(`/employees/${id}`, { method: 'PUT', body: request })
  }

  /** Marks the employee as no longer working here. PATCH /employees/{id}/status (contract 3.6) */
  function deactivateEmployee(id: number) {
    return setEmployeeActive(id, false)
  }

  /** Brings a deactivated employee back. PATCH /employees/{id}/status (contract 3.6) */
  function reactivateEmployee(id: number) {
    return setEmployeeActive(id, true)
  }

  /** Stops the employee from signing in. PATCH /employees/{id}/login-status (contract 3.7) */
  function disableLogin(id: number) {
    return setLoginEnabled(id, false)
  }

  /** Lets the employee sign in again. PATCH /employees/{id}/login-status (contract 3.7) */
  function enableLogin(id: number) {
    return setLoginEnabled(id, true)
  }

  /** Gives the employee a new temporary password (also unlocks them). POST /employees/{id}/password-reset (contract 3.8) */
  function resetPassword(id: number, temporaryPassword: string) {
    const body: PasswordResetRequest = { temporaryPassword }
    return api<EmployeeResponse>(`/employees/${id}/password-reset`, { method: 'POST', body })
  }

  /** Removes the lock after too many wrong passwords. POST /employees/{id}/unlock, no body (contract 3.9) */
  function unlockAccount(id: number) {
    return api<EmployeeResponse>(`/employees/${id}/unlock`, { method: 'POST' })
  }

  // Helpers: the endpoint takes a true/false body; the named actions above say which one.

  function setEmployeeActive(id: number, active: boolean) {
    const body: EmployeeStatusRequest = { active }
    return api<EmployeeResponse>(`/employees/${id}/status`, { method: 'PATCH', body })
  }

  function setLoginEnabled(id: number, enabled: boolean) {
    const body: LoginStatusRequest = { enabled }
    return api<EmployeeResponse>(`/employees/${id}/login-status`, { method: 'PATCH', body })
  }

  return {
    getEmployees,
    createEmployee,
    updateEmployee,
    deactivateEmployee,
    reactivateEmployee,
    disableLogin,
    enableLogin,
    resetPassword,
    unlockAccount
  }
}
