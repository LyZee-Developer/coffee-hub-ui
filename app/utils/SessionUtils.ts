import type { SessionResponse } from '~/types/auth'

/**
 * Helpers for the login answer (SessionResponse) that the auth store keeps in sessionStorage
 * while sign-in security is paused (owner's choice 2026-12-23). Pure functions only.
 */

/**
 * True when a value read back from storage still looks like a SessionResponse.
 * Guards against a broken, hand-edited or older saved value: the app then asks for a new sign-in
 * instead of crashing on a missing field. It only checks the fields the app reads at start-up.
 * @example isSavedSession(readStorage('session', null, 'session'))
 */
export function isSavedSession(value: unknown): value is SessionResponse {
  if (typeof value !== 'object' || value === null) return false
  const session = value as Partial<SessionResponse>
  const employee = session.employee
  if (typeof employee !== 'object' || employee === null) return false
  const hasEmployeeFields = typeof employee.id === 'number'
    && typeof employee.username === 'string'
    && typeof employee.fullName === 'string'
  // null is fine: an employee may have no role yet (owner's choice 2026-12-24).
  const hasValidRole = employee.role === null || typeof employee.role?.code === 'string'
  return hasEmployeeFields && hasValidRole && Array.isArray(session.branches)
}
