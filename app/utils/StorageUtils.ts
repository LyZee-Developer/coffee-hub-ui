/**
 * Safe access to the browser's localStorage / sessionStorage for small UI preferences
 * (e.g. a collapsed sidebar, the last sort choice).
 *
 * NEVER store here: session tokens, passwords (temporary ones included), or personal data such as
 * names, emails or phone numbers. The session lives in the httpOnly cookie only (CLAUDE.md, auth decision),
 * and anything in web storage can be read by any script on the page.
 * One temporary exception (owner's choice 2026-12-23): store/auth.ts keeps the login answer in sessionStorage
 * while sign-in security is paused. It goes away when the cookie sign-in comes back.
 *
 * Every function works on the server and in tests too: without a browser (or when storage is blocked,
 * e.g. private browsing) reads return the fallback and writes return false. Nothing throws.
 * Keys are prefixed with `coffee-hub:` so they don't clash with other apps on the same domain.
 */

/** Which browser storage to use: kept across visits (`local`) or only for this tab (`session`). */
export type StorageArea = 'local' | 'session'

const STORAGE_KEY_PREFIX = 'coffee-hub:'

/**
 * Reads a stored JSON value, or `fallback` when it is missing, unreadable or there is no browser.
 * @example readStorage('employees.sort', 'fullName,asc')
 */
export function readStorage<T>(key: string, fallback: T, area: StorageArea = 'local'): T {
  const storage = getBrowserStorage(area)
  if (!storage) return fallback
  try {
    const stored = storage.getItem(STORAGE_KEY_PREFIX + key)
    return stored === null ? fallback : JSON.parse(stored) as T
  } catch {
    // Broken JSON (edited by hand, older app version): behave as if nothing was stored.
    return fallback
  }
}

/**
 * Stores a value as JSON. Returns false when it couldn't be stored (no browser, blocked, storage full).
 * @example writeStorage('employees.sort', 'createdAt,desc')
 */
export function writeStorage<T>(key: string, value: T, area: StorageArea = 'local'): boolean {
  const storage = getBrowserStorage(area)
  if (!storage) return false
  try {
    storage.setItem(STORAGE_KEY_PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

/**
 * Deletes a stored value. Safe to call when it doesn't exist or there is no browser.
 * @example removeStorage('employees.sort')
 */
export function removeStorage(key: string, area: StorageArea = 'local'): void {
  const storage = getBrowserStorage(area)
  try {
    storage?.removeItem(STORAGE_KEY_PREFIX + key)
  } catch {
    // Blocked storage: there is nothing to remove.
  }
}

/** The browser storage, or null on the server or when the browser refuses access (it can throw). */
function getBrowserStorage(area: StorageArea): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    return area === 'local' ? window.localStorage : window.sessionStorage
  } catch {
    return null
  }
}

/**
 * True when something is stored under the key.
 * @example hasStorageKey('sidebar-collapsed')
 */
export function hasStorageKey(key: string, area: StorageArea = 'local'): boolean {
  try {
    return getBrowserStorage(area)?.getItem(STORAGE_KEY_PREFIX + key) != null
  } catch {
    // Blocked storage counts as empty.
    return false
  }
}

/**
 * Removes every value this app stored (only `coffee-hub:` keys; other apps on the domain keep theirs).
 * Useful on sign-out so the next person on a shared till starts clean.
 */
export function clearAppStorage(area: StorageArea = 'local'): void {
  const storage = getBrowserStorage(area)
  if (!storage) return
  try {
    const appKeys = Object.keys(storage).filter(key => key.startsWith(STORAGE_KEY_PREFIX))
    for (const key of appKeys) storage.removeItem(key)
  } catch {
    // Blocked storage: there is nothing we can clear.
  }
}
