import type { BranchSummary } from './branch'

/** Auth types, mirroring docs/features/04-organisation/api-contract.md (SessionResponse and friends). */

export interface LoginRequest {
  username: string
  password: string
}

export interface CurrentBranchRequest {
  branchId: number
}

export interface RoleSummary {
  id: number
  /** Role code such as 'OWNER'. Roles are data (a table), so this is any string, not a fixed list. */
  code: string
  name: string
  nameEn: string | null
}

export interface EmployeeSummary {
  id: number
  employeeCode: string
  fullName: string
  fullNameEn: string | null
  username: string
  /** null = no role yet. */
  role: RoleSummary | null
}

/** One company per installation, so there is no id. */
export interface BusinessSummary {
  name: string
  nameEn: string | null
}

export interface SessionResponse {
  employee: EmployeeSummary
  /** null until the owner saves the business settings for the first time. */
  business: BusinessSummary | null
  branches: BranchSummary[]
  currentBranch: BranchSummary | null
}
