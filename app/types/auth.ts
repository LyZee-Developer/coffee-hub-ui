import type { BranchSummary } from './branch'

export type EmployeeRole = 'OWNER' | 'MANAGER' | 'CASHIER'

export interface LoginRequest {
  email: string
  password: string
}

export interface CurrentBranchRequest {
  branchId: number
}

export interface EmployeeSummary {
  id: number
  fullName: string
  email: string
  phone: string | null
  role: EmployeeRole
}

export interface BusinessSummary {
  id: number
  name: string
}

export interface SessionResponse {
  employee: EmployeeSummary
  business: BusinessSummary
  branches: BranchSummary[]
  currentBranch: BranchSummary | null
  passwordChangeRequired: boolean
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}
