import type { EmployeeGender } from '~/types/employee'

export const EMPLOYEE_MAX_LENGTH = {
  fullName: 150,
  fullNameEn: 150,
  cardIdentityNo: 30,
  phone: 32,
  address: 255,
  jobTitle: 80
} as const

export const EMPLOYEE_GENDERS: readonly { value: EmployeeGender, labelKey: string }[] = [
  { value: 'MALE', labelKey: 'employees.gender.MALE' },
  { value: 'FEMALE', labelKey: 'employees.gender.FEMALE' },
  { value: 'OTHER', labelKey: 'employees.gender.OTHER' }
]

/** The `type` of an employee's files in the file API. Always this word, or the photo is not found again. */
export const EMPLOYEE_FILE_TYPE = 'EMPLOYEE'

export const EMPLOYEE_PAGE_SIZE = 20

export const BRANCH_OPTIONS_SIZE = 100

export const EMPLOYEE_SEARCH_DELAY_MS = 300

export type EmployeeViewMode = 'table' | 'cards'
