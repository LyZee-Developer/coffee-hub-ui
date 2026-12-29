import type {
  AccountStatusRequest,
  CreateUserAccountRequest,
  ResetPasswordRequest,
  UserAccountResponse
} from '~/types/userAccount'
import type { UserAccountSummary } from '~/types/userPermission'

/** The app waits for the permissions before it opens a page, so a server that hangs must not block it for long. */
const PERMISSIONS_TIMEOUT_MS = 8000

/**
 * HTTP calls for logins: /employees/{id}/user-account/** (contract Phase 5; `{id}` is the EMPLOYEE id, not the login id)
 * and /user-accounts/options (user-permission-api-requests.md, section 2).
 * Stateless: no store, no navigation. On failure each function throws the FetchError from `useApi()`.
 */
export function useUserAccountService() {
  const api = useApi()

  /** The logins that can get extra permissions, sorted by username. Not paged. GET /user-accounts/options */
  function options() {
    return api<UserAccountSummary[]>('/user-accounts/options')
  }

  /** One employee's login; 404 NOT_FOUND when they have none. GET /employees/{id}/user-account */
  function getOne(employeeId: number) {
    return api<UserAccountResponse>(`/employees/${employeeId}/user-account`)
  }

  /** The permission codes this employee may use now, sorted; [] for a disabled login. GET /employees/{id}/user-account/permissions */
  function getPermissions(employeeId: number) {
    return api<string[]>(`/employees/${employeeId}/user-account/permissions`, { timeout: PERMISSIONS_TIMEOUT_MS })
  }

  /** Creates the employee's login; it can sign in right away. POST /employees/{id}/user-account (201) */
  function create(employeeId: number, body: CreateUserAccountRequest) {
    return api<UserAccountResponse>(`/employees/${employeeId}/user-account`, { method: 'POST', body })
  }

  /** Sets a new password; also removes a lock. Answers data: null. POST /employees/{id}/user-account/reset-password */
  function resetPassword(employeeId: number, newPassword: string) {
    const body: ResetPasswordRequest = { newPassword }
    return api<null>(`/employees/${employeeId}/user-account/reset-password`, { method: 'POST', body })
  }

  /** Switches the login off or back on; nothing is deleted. PATCH /employees/{id}/user-account/status */
  function changeStatus(employeeId: number, enabled: boolean) {
    const body: AccountStatusRequest = { enabled }
    return api<UserAccountResponse>(`/employees/${employeeId}/user-account/status`, { method: 'PATCH', body })
  }

  return {
    options,
    getOne,
    getPermissions,
    create,
    resetPassword,
    changeStatus
  }
}
