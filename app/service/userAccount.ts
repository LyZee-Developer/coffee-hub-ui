import type { ResetPasswordRequest } from '~/types/userAccount'
import type { UserAccountSummary } from '~/types/userPermission'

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

  /** Sets a new password; also removes a lock. Answers data: null. POST /employees/{id}/user-account/reset-password */
  function resetPassword(employeeId: number, newPassword: string) {
    const body: ResetPasswordRequest = { newPassword }
    return api<null>(`/employees/${employeeId}/user-account/reset-password`, { method: 'POST', body })
  }

  return {
    options,
    resetPassword
  }
}
