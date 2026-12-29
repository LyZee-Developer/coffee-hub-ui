import { toNumber } from './NumberUtils'
import { API_BASE } from '~/constant/ApiConstant'

/**
 * URL and query helpers. Pure functions, safe anywhere (they never read `window.location`).
 * For API calls pass `query` to `useApi()`; these are for page links, redirects and reading `route.query`.
 */

/** Code of the space character; everything below it is a control character. */
const FIRST_PRINTABLE_CHAR_CODE = 32

/** A value Vue Router may give for one query key: `?a=1` gives '1', `?a=1&a=2` gives ['1', '2']. */
export type RouteQueryValue = string | null | (string | null)[] | undefined

/** Values `buildQueryString` accepts. Arrays repeat the key (`?role=A&role=B`). */
export type QueryParams = Record<string, string | number | boolean | null | undefined | readonly (string | number | boolean)[]>

/**
 * The first value of a route query key as text, or '' when it is missing.
 * @example getFirstQueryValue(route.query.page) // '2' for ?page=2, '' when absent
 */
export function getFirstQueryValue(value: RouteQueryValue): string {
  const raw = Array.isArray(value) ? value[0] : value
  return raw ?? ''
}

/**
 * `?key=value&...` from an object, skipping `null`, `undefined` and blank text; '' when nothing is left.
 * @example buildQueryString({ role: 'CASHIER', page: 2, search: '' }) // '?role=CASHIER&page=2'
 */
export function buildQueryString(params: QueryParams): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    const values = Array.isArray(value) ? value : [value]
    for (const item of values) {
      if (item === null || item === undefined || String(item).trim() === '') continue
      search.append(key, String(item))
    }
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}

/**
 * Adds query params to a path that may already have some (later values win).
 * @example appendQuery('/employees?page=2', { role: 'CASHIER' }) // '/employees?page=2&role=CASHIER'
 */
export function appendQuery(path: string, params: QueryParams): string {
  const [base = '', existing = ''] = path.split('?', 2)
  const merged: QueryParams = Object.fromEntries(new URLSearchParams(existing))
  return base + buildQueryString({ ...merged, ...params })
}

/**
 * Joins URL parts with exactly one `/` between them.
 * @example joinUrl('/api/v1/', '/employees', '21') // '/api/v1/employees/21'
 */
export function joinUrl(...parts: string[]): string {
  return parts
    .filter(part => part !== '')
    .map((part, index) => {
      const withoutTrailing = part.replace(/\/+$/, '')
      return index === 0 ? withoutTrailing : withoutTrailing.replace(/^\/+/, '')
    })
    .join('/')
}

/**
 * Where the browser finds an uploaded file. The API gives the address without its base.
 * @example apiFileUrl('/files/7/content') // '/api/files/7/content'
 */
export function apiFileUrl(url: string): string {
  return joinUrl(API_BASE, url)
}

/**
 * True only for a path inside this app ('/employees'), so a `?redirect=` value can't send the user to
 * another site (open-redirect protection). Rejects full URLs, `//host` and backslash tricks.
 * @example isSafeRedirectPath('/employees?page=2') // true
 * @example isSafeRedirectPath('//evil.example') // false
 * @example isSafeRedirectPath('https://evil.example') // false
 */
export function isSafeRedirectPath(path: string | null | undefined): path is string {
  if (!path || !path.startsWith('/')) return false
  if (path.startsWith('//') || path.includes('\\')) return false
  // Control characters (tabs, newlines) are dropped by browsers and can hide a "//".
  return !hasControlCharacter(path)
}

/** True when the text has a character below space (code 32): tab, newline, null and similar. */
function hasControlCharacter(text: string): boolean {
  for (let index = 0; index < text.length; index++) {
    if (text.charCodeAt(index) < FIRST_PRINTABLE_CHAR_CODE) return true
  }
  return false
}

/**
 * A route query value as a number, or `null` when it is missing or not a number.
 * @example getQueryNumber(route.query.branch) // 7 for ?branch=7
 */
export function getQueryNumber(value: RouteQueryValue): number | null {
  return toNumber(getFirstQueryValue(value))
}

/**
 * A query string as an object (the last value wins for repeated keys).
 * @example parseQueryString('?page=2&role=CASHIER') // { page: '2', role: 'CASHIER' }
 */
export function parseQueryString(query: string): Record<string, string> {
  return Object.fromEntries(new URLSearchParams(query.startsWith('?') ? query.slice(1) : query))
}

/**
 * True for a link that leaves the app (has a scheme like "https:" or starts with "//").
 * @example isExternalUrl('https://example.com') // true
 * @example isExternalUrl('/employees') // false
 */
export function isExternalUrl(url: string): boolean {
  return /^([a-z][a-z\d+.-]*:|\/\/)/i.test(url.trim())
}
