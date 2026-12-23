export interface BranchSummary {
  id: number
  code: string
  name: string
  nameEn: string | null
}

export interface BranchResponse {
  id: number
  code: string
  name: string
  nameEn: string | null
  phone: string | null
  address: string | null
  city: string | null
  active: boolean
  employeeCount: number
  createdAt: string
  createdBy: string | null
  updatedAt: string | null
  updatedBy: string | null
}

export interface BranchRequest {
  code: string
  name: string
  nameEn: string | null
  phone: string | null
  address: string | null
  city: string | null
}

export interface BranchStatusRequest {
  active: boolean
}

export interface BranchListQuery {
  page: number
  size: number
  /** Only active (true) or only turned-off (false) branches; leave out for both. */
  active?: boolean
}
