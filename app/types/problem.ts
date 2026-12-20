export type ProblemCode
  = | 'VALIDATION_FAILED' | 'MALFORMED_REQUEST' | 'UNAUTHENTICATED' | 'INVALID_CREDENTIALS'
    | 'ACCOUNT_LOCKED' | 'ACCOUNT_DISABLED' | 'CSRF_INVALID' | 'ACCESS_DENIED'
    | 'BRANCH_NOT_ALLOWED' | 'BRANCH_NOT_SELECTED' | 'NOT_FOUND' | 'METHOD_NOT_ALLOWED' | 'NOT_ACCEPTABLE'
    | 'UNSUPPORTED_MEDIA_TYPE' | 'INTERNAL_ERROR'

export interface FieldError {
  field: string
  message: string
}

export interface Problem {
  type: string
  title: string
  status: number
  detail: string
  instance: string
  code: ProblemCode
  errors?: FieldError[]
  lockedUntil?: string
}
