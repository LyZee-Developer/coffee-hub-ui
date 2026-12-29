export const BRANCH_CODE_PATTERN = /^[A-Za-z0-9-]+$/

export const BRANCH_MAX_LENGTH = {
  code: 20,
  name: 150,
  nameEn: 150,
  phone: 32,
  address: 255,
  city: 100
} as const

export const BRANCH_PAGE_SIZE = 20

export type BranchViewMode = 'table' | 'cards'
