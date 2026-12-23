import type { Problem } from '~/types/problem'

/**
 * Turns a failed employee request into what the Employees page shows. Pure: returns translation KEYS
 * (i18n/locales/<code>/employees.json); the page calls t(). The server's English `message` is never shown.
 * Codes: Organisation management contract, "New error codes" and Phase 4.
 */

/** The form fields the server may mark (same names as the JSON fields of EmployeeRequest). */
const EMPLOYEE_FORM_FIELDS = [
  'fullName', 'fullNameEn', 'gender', 'dateOfBirth', 'cardIdentityNo', 'phone1', 'phone2',
  'address', 'jobTitle', 'hireDate', 'endDate', 'roleId', 'branchIds'
] as const

export type EmployeeFormField = typeof EMPLOYEE_FORM_FIELDS[number]

/** Messages for 400 errors on fields whose reason is known from the contract; the others get "Check this field." */
const FIELD_MESSAGE_KEYS: Partial<Record<EmployeeFormField, string>> = {
  roleId: 'employees.errors.roleInactive',
  branchIds: 'employees.errors.branchesInvalid',
  endDate: 'employees.errors.endBeforeHire',
  dateOfBirth: 'employees.errors.birthNotPast'
}

/** Where to show a save error: under fields, or in the banner above the form. */
export interface EmployeeSaveErrorKeys {
  fields: { name: EmployeeFormField, messageKey: string }[]
  bannerKey: string | null
}

/**
 * Create / update failed. 409s and 400 field errors go under their fields; anything else is a banner.
 * @example employeeSaveErrorKeys({ code: 'CARD_IDENTITY_TAKEN', ... })
 * // { fields: [{ name: 'cardIdentityNo', messageKey: 'employees.errors.cardTaken' }], bannerKey: null }
 */
export function employeeSaveErrorKeys(problem: Problem | null): EmployeeSaveErrorKeys {
  if (problem?.code === 'CARD_IDENTITY_TAKEN') {
    return { fields: [{ name: 'cardIdentityNo', messageKey: 'employees.errors.cardTaken' }], bannerKey: null }
  }
  if (problem?.code === 'LAST_ACTIVE_OWNER') {
    return { fields: [{ name: 'roleId', messageKey: 'employees.errors.lastOwnerRole' }], bannerKey: null }
  }
  if (problem?.code === 'VALIDATION_FAILED') {
    const fields = problem.errors
      .map(error => error.field)
      .filter(isEmployeeFormField)
      .map(name => ({ name, messageKey: FIELD_MESSAGE_KEYS[name] ?? 'employees.errors.invalidField' }))
    return { fields, bannerKey: 'employees.errors.checkFields' }
  }
  if (problem?.code === 'NOT_FOUND') {
    return { fields: [], bannerKey: 'employees.errors.notFound' }
  }
  // MALFORMED_REQUEST, network error, 5xx or a code this page doesn't expect.
  return { fields: [], bannerKey: 'employees.errors.saveFailed' }
}

/**
 * Turning an employee off or on failed.
 * @example employeeStatusErrorKey({ code: 'LAST_ACTIVE_OWNER', ... }) // 'employees.errors.lastOwnerStatus'
 */
export function employeeStatusErrorKey(problem: Problem | null): string {
  if (problem?.code === 'LAST_ACTIVE_OWNER') return 'employees.errors.lastOwnerStatus'
  if (problem?.code === 'NOT_FOUND') return 'employees.errors.notFound'
  return 'employees.errors.statusFailed'
}

function isEmployeeFormField(field: string): field is EmployeeFormField {
  return (EMPLOYEE_FORM_FIELDS as readonly string[]).includes(field)
}
