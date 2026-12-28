import type { EmployeeResponse } from './employee'

/** User account (login) types, mirroring docs/features/04-organisation/user-account-api-requests.md. */

/** One employee's login. The password is never sent back. Times are UTC with `Z`. */
export interface UserAccountResponse {
  /** The login's own id; the URLs of this API use `employeeId` instead. */
  id: number
  employeeId: number
  /** Always lower case. */
  username: string
  /** false = switched off; can't sign in. */
  enabled: boolean
  /** true while `lockedUntil` is in the future (15 minutes after 5 wrong passwords). */
  locked: boolean
  lockedUntil: string | null
  /** Wrong passwords counted toward the next lock. */
  failedLoginAttempts: number
  /** null = never signed in. */
  lastLoginAt: string | null
  passwordChangedAt: string
  createdAt: string
  createdBy: string | null
  updatedAt: string | null
  updatedBy: string | null
}

/** Body of POST /employees/{id}/user-account. */
export interface CreateUserAccountRequest {
  username: string
  password: string
}

/** Body of POST /employees/{id}/user-account/reset-password. */
export interface ResetPasswordRequest {
  newPassword: string
}

/** Body of PATCH /employees/{id}/user-account/status. */
export interface AccountStatusRequest {
  enabled: boolean
}

/** One row of Settings > User accounts: the login together with the person it belongs to. */
export interface EmployeeAccount {
  employee: EmployeeResponse
  account: UserAccountResponse
}
