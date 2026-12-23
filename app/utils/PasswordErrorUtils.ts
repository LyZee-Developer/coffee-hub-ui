import type { Problem } from '~/types/problem'

/**
 * Turns a failed "change / reset my password" request into what the Change password page shows.
 * Pure: returns translation KEYS (settings.password.errors.* in i18n/locales/<code>/app.json); the page calls t().
 * Codes come from two calls: POST /auth/login (checks the current password) and the reset (contract 5.4).
 */

/** The page's fields the server can mark. */
export type PasswordFormField = 'currentPassword' | 'newPassword'

/** Where to show a save error: under a field, or in the banner above the form. */
export interface PasswordSaveErrorKeys {
  fields: { name: PasswordFormField, messageKey: string }[]
  bannerKey: string | null
}

/**
 * @example passwordSaveErrorKeys({ code: 'INVALID_CREDENTIALS', ... })
 * // { fields: [{ name: 'currentPassword', messageKey: 'settings.password.errors.currentWrong' }], bannerKey: null }
 */
export function passwordSaveErrorKeys(problem: Problem | null): PasswordSaveErrorKeys {
  if (problem?.code === 'INVALID_CREDENTIALS') {
    return { fields: [{ name: 'currentPassword', messageKey: 'settings.password.errors.currentWrong' }], bannerKey: null }
  }
  if (problem?.code === 'VALIDATION_FAILED') {
    // The server repeats the rules the page already checks (length, 72 bytes, not the username).
    return { fields: [{ name: 'newPassword', messageKey: 'settings.password.errors.newRejected' }], bannerKey: null }
  }
  if (problem?.code === 'ACCOUNT_LOCKED') return { fields: [], bannerKey: 'settings.password.errors.locked' }
  if (problem?.code === 'ACCOUNT_DISABLED') return { fields: [], bannerKey: 'settings.password.errors.disabled' }
  if (problem?.code === 'NOT_FOUND') return { fields: [], bannerKey: 'settings.password.errors.noLogin' }
  // Network error, 5xx or a code this page doesn't expect.
  return { fields: [], bannerKey: 'settings.password.errors.saveFailed' }
}
