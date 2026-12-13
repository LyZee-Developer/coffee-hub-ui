/**
 * JSON helpers that never throw. The result of `parseJson` is NOT checked: for data that matters, validate its
 * shape (Zod) before trusting it. API bodies don't need these: `useApi` already reads JSON.
 */

/**
 * Parsed JSON, or `fallback` when the text is empty or broken.
 * @example parseJson('{"a":1}', {}) // { a: 1 }
 * @example parseJson('oops', []) // []
 */
export function parseJson<T>(text: string | null | undefined, fallback: T): T {
  if (typeof text !== 'string' || text.trim() === '') return fallback
  try {
    return JSON.parse(text) as T
  } catch {
    // Broken JSON is an expected case for this helper: use the fallback.
    return fallback
  }
}

/**
 * JSON text; `pretty` adds indentation for files people read.
 * @example toJson({ a: 1 }) // '{"a":1}'
 */
export function toJson(value: unknown, pretty = false): string {
  return JSON.stringify(value, null, pretty ? 2 : undefined)
}

/**
 * True when the text is valid JSON.
 * @example isValidJson('{"a":1}') // true
 */
export function isValidJson(text: string | null | undefined): boolean {
  if (typeof text !== 'string' || text.trim() === '') return false
  try {
    JSON.parse(text)
    return true
  } catch {
    // Not JSON is the expected answer here, not an error.
    return false
  }
}
