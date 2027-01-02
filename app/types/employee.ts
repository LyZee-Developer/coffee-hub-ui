import type { RoleSummary } from './auth'
import type { BranchSummary } from './branch'
import type { ImageSummary } from './file'

/**
 * Employee types, mirroring docs/features/04-organisation/api-contract-management.md, Phase 4 (APPROVED 2026-12-23).
 * Dates without time (`dateOfBirth`, `hireDate`, `endDate`) are `YYYY-MM-DD`; `createdAt` / `updatedAt` are UTC with `Z`.
 */

export type EmployeeGender = 'MALE' | 'FEMALE' | 'OTHER'

/** The same object comes back from the list, get, create, update and status endpoints. */
export interface EmployeeResponse {
  id: number
  /** `EMP` + id, made by the server, never changes. */
  employeeCode: string
  fullName: string
  fullNameEn: string | null
  gender: EmployeeGender
  dateOfBirth: string | null
  cardIdentityNo: string | null
  phone1: string | null
  phone2: string | null
  address: string | null
  jobTitle: string | null
  hireDate: string | null
  endDate: string | null
  /** null = no role yet; one can be given later by editing the employee. */
  role: RoleSummary | null
  /** Active links to active branches, sorted by code. Always `[]` for an OWNER (an owner works in every branch). */
  branches: BranchSummary[]
  hasLogin: boolean
  /** The login name; null when `hasLogin` is false. */
  username: string | null
  /** Uploaded images, in order; `[]` when there are none. The first one is the photo to show. */
  images: ImageSummary[]
  active: boolean
  createdAt: string
  createdBy: string | null
  updatedAt: string | null
  updatedBy: string | null
}

/** Body of POST /employees and PUT /employees/{id}. PUT replaces every field; a missing one becomes null. */
export interface EmployeeRequest {
  fullName: string
  fullNameEn: string | null
  gender: EmployeeGender
  dateOfBirth: string | null
  cardIdentityNo: string | null
  phone1: string | null
  phone2: string | null
  address: string | null
  jobTitle: string | null
  hireDate: string | null
  endDate: string | null
  /** null = no role. PUT with null takes the role away. */
  roleId: number | null
  /** At least one active branch, each once. Ignored by the server for an OWNER. */
  branchIds: number[]
}

export interface EmployeeStatusRequest {
  active: boolean
}

/** Filters of GET /employees and GET /employees/export. Leave one out (undefined) to not filter by it. */
export interface EmployeeFilterQuery {
  /** Text found in the code, full name, English name or phones. */
  q?: string
  roleId?: number
  branchId?: number
  active?: boolean
  /** true = only people with a user account; false = only people without one. */
  hasLogin?: boolean
  /** Field and direction, e.g. 'fullName,desc'. Left out = by employee code. */
  sort?: string
}

/** Query of GET /employees: the filters and which page. */
export interface EmployeeListQuery extends EmployeeFilterQuery {
  page: number
  size: number
}

/** The filters above the employee list (page state, turned into an EmployeeListQuery by EmployeeUtils). */
export interface EmployeeListFilters {
  /** Search text; blank means no search. */
  q: string
  roleId: number | null
  branchId: number | null
  status: 'all' | 'active' | 'inactive'
}
