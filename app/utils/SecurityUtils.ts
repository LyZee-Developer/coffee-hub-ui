import { maskText } from './StringUtils'

/**
 * Small security helpers for the browser. They protect what the screen SHOWS; real security is on the server
 * (cookie session, CSRF, role checks). Never keep tokens or passwords in JS state, storage or logs.
 */

/** Letters and digits without look-alikes (no 0/O, 1/l/I), easy to read aloud. */
const READABLE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'

/** Largest byte value that keeps every alphabet letter equally likely (rejection sampling). */
function getByteLimit(alphabetLength: number): number {
  return 256 - (256 % alphabetLength)
}

/**
 * Random text from the browser's secure generator (`crypto.getRandomValues`, never `Math.random`).
 * @example randomString(12) // e.g. 'k7RmPq2xTz9a'
 */
export function randomString(length: number, alphabet: string = READABLE_ALPHABET): string {
  if (alphabet.length < 2 || alphabet.length > 256) throw new RangeError('alphabet must have 2 to 256 characters')
  const byteLimit = getByteLimit(alphabet.length)
  let result = ''
  while (result.length < length) {
    for (const byte of crypto.getRandomValues(new Uint8Array(length * 2))) {
      // Bytes at or above the limit are skipped, otherwise some letters would come up more often.
      if (byte < byteLimit && result.length < length) result += alphabet[byte % alphabet.length]
    }
  }
  return result
}

/**
 * A random id for things that live only in the browser (e.g. a key for a new, unsaved row). Not a secret.
 * @example randomId() // '3f1c2a7e-...'
 */
export function randomId(): string {
  return crypto.randomUUID()
}

/**
 * Hides most of an email for a confirmation message: "dara@example.com" becomes "d***@example.com".
 */
export function maskEmail(email: string): string {
  const atIndex = email.indexOf('@')
  if (atIndex <= 0) return '***'
  return `${email[0]}***${email.slice(atIndex)}`
}

/**
 * Shows only the last 3 digits of a phone.
 * @example maskPhone('012345678') // '******678'
 */
export function maskPhone(phone: string): string {
  return maskText(phone, 3)
}
