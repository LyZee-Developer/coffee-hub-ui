import type { Problem } from '~/types/problem'

/**
 * Turns a failed user account request into what Settings > User accounts shows. Pure: returns translation KEYS
 * (i18n/locales/<code>/userAccounts.json); the component calls t(). The server's English `message` is never shown.
 * Codes: user-account-api-requests.md, section 7.
 */

export type UserAccountFormField = 'username' | 'password'

/** Where to show a save error: under fields, or in the banner above the form. */
export interface UserAccountSaveErrorKeys {
  fields: { name: UserAccountFormField, messageKey: string }[]
  bannerKey: string | null
}

/** The form's field for each field name the server uses; reset calls the password `newPassword`. */
const FORM_FIELDS: Record<string, UserAccountFormField> = {
  username: 'username',
  password: 'password',
  newPassword: 'password'
}

/** Creating a login or resetting its password failed. */
export function userAccountSaveErrorKeys(problem: Problem | null): UserAccountSaveErrorKeys {
  switch (problem?.code) {
    case 'USERNAME_TAKEN':
      return { fields: [{ name: 'username', messageKey: 'userAccounts.errors.usernameTaken' }], bannerKey: null }
    case 'VALIDATION_FAILED':
      return { fields: refusedFields(problem), bannerKey: 'userAccounts.errors.checkFields' }
    case 'USER_ACCOUNT_EXISTS':
      return { fields: [], bannerKey: 'userAccounts.errors.accountExists' }
    case 'EMPLOYEE_INACTIVE':
      return { fields: [], bannerKey: 'userAccounts.errors.employeeInactive' }
    case 'NOT_FOUND':
      return { fields: [], bannerKey: 'userAccounts.errors.notFound' }
    default:
      // Network error, 5xx or a code this page doesn't expect.
      return { fields: [], bannerKey: 'userAccounts.errors.saveFailed' }
  }
}

/** Switching a login off or on failed. */
export function userAccountStatusErrorKey(problem: Problem | null): string {
  return problem?.code === 'NOT_FOUND' ? 'userAccounts.errors.notFound' : 'userAccounts.errors.statusFailed'
}

function refusedFields(problem: Problem): UserAccountSaveErrorKeys['fields'] {
  return problem.errors.flatMap((error) => {
    const name = FORM_FIELDS[error.field]
    return name ? [{ name, messageKey: 'userAccounts.errors.invalidField' }] : []
  })
}
