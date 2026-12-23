/**
 * Fixed data for the Branch screens: the rules of the Organisation management contract (Phase 2, POST /branches).
 * The server checks the same rules; the form checks them first so people see mistakes before saving.
 */

/** Code: 1-20 letters, digits or '-'. The server stores it UPPER-case. */
export const BRANCH_CODE_PATTERN = /^[A-Za-z0-9-]+$/

/** Longest text the server accepts for each field (same numbers as the database columns). */
export const BRANCH_MAX_LENGTH = {
  code: 20,
  name: 150,
  nameEn: 150,
  phone: 32,
  address: 255,
  city: 100
} as const

/** Branches per page in the list (the contract's default page size). */
export const BRANCH_PAGE_SIZE = 20

/** The two ways to show the list. */
export type BranchViewMode = 'table' | 'cards'
