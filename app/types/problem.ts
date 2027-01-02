export type ProblemCode
  = | 'VALIDATION_FAILED' | 'MALFORMED_REQUEST' | 'UNAUTHENTICATED' | 'INVALID_CREDENTIALS'
    | 'ACCOUNT_LOCKED' | 'ACCOUNT_DISABLED' | 'CSRF_INVALID' | 'ACCESS_DENIED'
    | 'BRANCH_NOT_ALLOWED' | 'BRANCH_NOT_SELECTED' | 'NOT_FOUND' | 'METHOD_NOT_ALLOWED' | 'NOT_ACCEPTABLE'
    | 'UNSUPPORTED_MEDIA_TYPE' | 'INTERNAL_ERROR' | 'SERVICE_UNAVAILABLE'
    | 'BRANCH_CODE_TAKEN' | 'BRANCH_NAME_TAKEN' | 'LAST_ACTIVE_BRANCH'
    | 'CARD_IDENTITY_TAKEN' | 'LAST_ACTIVE_OWNER'
    | 'PERMISSION_CODE_TAKEN' | 'ROLE_PROTECTED' | 'ROLE_CODE_TAKEN' | 'ROLE_IN_USE'
    | 'EMPLOYEE_INACTIVE' | 'USER_ACCOUNT_EXISTS' | 'USERNAME_TAKEN'
    | 'CATEGORY_IN_USE'

export interface FieldError {
  field: string
  message: string
}

/**
 * Every API body (owner's choice 2026-12-20): `{ status, message, timestamp, data }`.
 * `useApi()` hands services only `data` of a success, so services keep their plain types.
 */
export interface ApiSuccess<T> {
  status: 'success'
  message: string
  timestamp: string
  data: T
}

/** The body of a failed call. `errors` lists the fields to mark (empty when none); `data` holds extra facts. */
export interface Problem {
  status: 'error'
  message: string
  timestamp: string
  code: ProblemCode
  errors: FieldError[]
  data: { lockedUntil?: string } | null
}
