import type { ResetPasswordRequest } from '~/types/userAccount'

/**
 * HTTP calls for /employees/{id}/user-account/** (contract Phase 5). `{id}` is the EMPLOYEE id, not the login id.
 * Stateless: no store, no navigation. On failure each function throws the FetchError from `useApi()`.
 */
export function useUserAccountService() {
  const api = useApi()

  /** Sets a new password; also removes a lock. Answers data: null. POST /employees/{id}/user-account/reset-password */
  function resetPassword(employeeId: number, newPassword: string) {
    const body: ResetPasswordRequest = { newPassword }
    return api<null>(`/employees/${employeeId}/user-account/reset-password`, { method: 'POST', body })
  }

  return {
    resetPassword
  }
}
