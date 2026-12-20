import type { CreateEmployeeRequest } from '~/types/employee'
import type { Problem } from '~/types/problem'
import type { EmployeeFormErrors } from '~/components/employees/EmployeeFormSlideover.vue'

/**
 * Copy and error mapping for the /employees screens (Feature 2 ui-spec sections 5, 8 and 11).
 * Network and server errors always use our own text, never the server's (Feature 1 B12 item 7).
 * The constants below are translation keys (texts in i18n/locales/<code>/employees.json); utils stay pure,
 * so the page or component turns a key into text with `t(key)`.
 */

export const EMPLOYEE_MESSAGES = {
  emailTaken: 'employees.messages.emailTaken',
  checkFields: 'employees.messages.checkFields',
  saveFailed: 'employees.messages.saveFailed',
  noAccess: 'employees.messages.noAccess',
  notFound: 'employees.messages.notFound',
  selfChange: 'employees.messages.selfChange',
  actionFailed: 'employees.messages.actionFailed',
  listUpdateFailed: 'employees.messages.listUpdateFailed',
  changesSaved: 'employees.messages.changesSaved'
} as const

/** Request fields the add/edit form can show an error on. */
const FORM_FIELDS: (keyof CreateEmployeeRequest)[] = ['fullName', 'email', 'phone', 'role', 'branchIds', 'temporaryPassword']

export interface EmployeeFormProblem {
  /** Messages per field, shown under the matching input. */
  errors: EmployeeFormErrors
  /** Message for the alert at the top of the form, or null. */
  banner: string | null
}

/**
 * Turns a failed add or edit into field errors and/or a banner (ui-spec 4.2 "Validation timing", 5).
 * NOT_FOUND and SELF_CHANGE_NOT_ALLOWED close the form, so the page handles them before calling this.
 * `translate` is the page's `t`: our own messages are keys, while field messages from the API are shown as sent.
 */
export function toEmployeeFormProblem(problem: Problem | null, translate: (key: string) => string): EmployeeFormProblem {
  if (problem?.code === 'EMAIL_TAKEN') return { errors: { email: translate(EMPLOYEE_MESSAGES.emailTaken) }, banner: null }
  if (problem?.code === 'ACCESS_DENIED') return { errors: {}, banner: translate(EMPLOYEE_MESSAGES.noAccess) }
  if (problem?.code !== 'VALIDATION_FAILED') return { errors: {}, banner: translate(EMPLOYEE_MESSAGES.saveFailed) }

  const errors: EmployeeFormErrors = {}
  let hasUnknownField = false
  for (const fieldError of problem.errors ?? []) {
    // Bean Validation names list items "branchIds[0]"; the form only knows "branchIds".
    const field = fieldError.field.replace(/\[\d+\]$/, '')
    if (isFormField(field)) errors[field] = fieldError.message
    else hasUnknownField = true
  }

  const hasFieldErrors = Object.keys(errors).length > 0
  return { errors, banner: hasUnknownField || !hasFieldErrors ? translate(EMPLOYEE_MESSAGES.checkFields) : null }
}

function isFormField(field: string): field is keyof CreateEmployeeRequest {
  return (FORM_FIELDS as string[]).includes(field)
}
