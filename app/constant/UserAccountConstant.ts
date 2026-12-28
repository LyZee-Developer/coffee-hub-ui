/**
 * Fixed data for Settings > User accounts: the rules of user-account-api-requests.md, section 3.
 * The server checks the same rules; the form checks them first so people see mistakes before saving.
 * The password rules are in utils/PasswordRulesUtils.ts (shared with Change password).
 */

/** 3 to 50 letters, digits or '@'. The server saves the username in lower case. */
export const USERNAME_PATTERN = /^[A-Za-z0-9@]{3,50}$/
export const USERNAME_MAX_LENGTH = 50

/** Kept small, because the page asks for each login on it separately (store/userAccount.ts). */
export const USER_ACCOUNT_PAGE_SIZE = 10

/** Employees loaded for the picker: the largest page the API gives. */
export const EMPLOYEE_OPTIONS_SIZE = 100

/** Wait this long after the last key press before searching, so typing a name sends one request. */
export const USER_ACCOUNT_SEARCH_DELAY_MS = 300
