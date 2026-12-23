import type { EmployeeGender } from '~/types/employee'

/**
 * Fixed data for the Employee screens: the rules of the Organisation management contract (Phase 4, POST /employees).
 * The server checks the same rules; the form checks them first so people see mistakes before saving.
 */

/** Longest text the server accepts for each field (same numbers as the database columns). */
export const EMPLOYEE_MAX_LENGTH = {
  fullName: 150,
  fullNameEn: 150,
  cardIdentityNo: 30,
  phone: 32,
  address: 255,
  jobTitle: 80
} as const

/** The genders the server accepts, with the translation key of each label (employees.json). */
export const EMPLOYEE_GENDERS: readonly { value: EmployeeGender, labelKey: string }[] = [
  { value: 'MALE', labelKey: 'employees.gender.MALE' },
  { value: 'FEMALE', labelKey: 'employees.gender.FEMALE' },
  { value: 'OTHER', labelKey: 'employees.gender.OTHER' }
]

/** Employees per page in the list (the contract's default page size). */
export const EMPLOYEE_PAGE_SIZE = 20

/** Branches loaded for the branch pickers: the largest page the API gives (contract section 0). */
export const BRANCH_OPTIONS_SIZE = 100

/** Wait this long after the last key press before searching, so typing a name sends one request, not one per letter. */
export const EMPLOYEE_SEARCH_DELAY_MS = 300

/** The two ways to show the list. */
export type EmployeeViewMode = 'table' | 'cards'
