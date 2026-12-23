import { getUtf8ByteLength } from './StringUtils'

/**
 * Rules for passwords that get SET (temporary passwords, a new own password).
 * Feature 2 api-contract 3.9a: BCrypt only reads the first 72 bytes, so a set password is
 * 8 characters minimum and at most 72 bytes in UTF-8 (72 ASCII letters, fewer with accents or Khmer).
 */

export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_BYTES = 72

/** True when the password is longer than the server can store (counted in UTF-8 bytes, not characters). */
export function isPasswordTooLong(password: string): boolean {
  return getUtf8ByteLength(password) > PASSWORD_MAX_BYTES
}

/** The longest password the contract allows, in characters (contract Phase 5, "password" rule). */
export const PASSWORD_MAX_LENGTH = 128

/** Why a new password is refused, or null when it is fine. The page turns it into a translated message. */
export type NewPasswordProblem = 'required' | 'tooShort' | 'tooLong' | 'tooManyBytes' | 'sameAsUsername'

/** True when the password equals the username, ignoring letter case (the server refuses it). */
export function isSameAsUsername(password: string, username: string): boolean {
  return password.toLowerCase() === username.toLowerCase()
}

/**
 * Checks a new password against the contract rules, in the order the server checks them.
 * Nothing is trimmed: spaces count, like on the server.
 * @example newPasswordProblem('abc', 'dara') // 'tooShort'
 * @example newPasswordProblem('Dara2026!', 'dara') // null
 */
export function newPasswordProblem(password: string, username: string): NewPasswordProblem | null {
  if (password === '') return 'required'
  if (password.length < PASSWORD_MIN_LENGTH) return 'tooShort'
  if (password.length > PASSWORD_MAX_LENGTH) return 'tooLong'
  if (isPasswordTooLong(password)) return 'tooManyBytes'
  if (isSameAsUsername(password, username)) return 'sameAsUsername'
  return null
}
