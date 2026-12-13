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
