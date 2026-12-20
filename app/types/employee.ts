import type { EmployeeRole } from './auth'
import type { BranchSummary } from './branch'

export type EmployeeStatus = 'ACTIVE' | 'INACTIVE'
export type EmployeeSortField = 'fullName' | 'email' | 'role' | 'createdAt'

export interface EmployeeLogin {
  enabled: boolean
  locked: boolean
  lockedUntil: string | null
  passwordChangeRequired: boolean
  lastLoginAt: string | null
}

export interface EmployeeResponse {
  id: number
  fullName: string
  email: string
  phone: string | null
  role: EmployeeRole
  active: boolean
  branches: BranchSummary[]
  login: EmployeeLogin
  createdAt: string
  updatedAt: string
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface EmployeeListQuery {
  page?: number
  size?: number
  sort?: `${EmployeeSortField},${'asc' | 'desc'}`
  search?: string
  role?: EmployeeRole
  branchId?: number
  status?: EmployeeStatus
}

export interface CreateEmployeeRequest {
  fullName: string
  email: string
  phone: string | null
  role: Exclude<EmployeeRole, 'OWNER'>
  branchIds: number[]
  temporaryPassword: string
}

export interface UpdateEmployeeRequest {
  fullName: string
  email: string
  phone: string | null
  role: EmployeeRole
  branchIds: number[]
}

export interface EmployeeStatusRequest { active: boolean }
export interface LoginStatusRequest { enabled: boolean }
export interface PasswordResetRequest { temporaryPassword: string }
