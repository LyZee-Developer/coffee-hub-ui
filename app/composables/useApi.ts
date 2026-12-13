import { useAuthStore } from '~/store/auth'
import type { FetchError } from 'ofetch'
import type { Problem } from '~/types/problem'

/**
 * Shared HTTP client for the Coffee Hub API. All API calls go through this.
 * Requests go to the Nuxt server at /api/v1, which proxies them to Spring Boot.
 *
 * - Cookies (CH_SESSION httpOnly, XSRF-TOKEN) travel same-origin; JS never reads the session token.
 * - POST/PUT/PATCH/DELETE send `X-XSRF-TOKEN` from the readable `XSRF-TOKEN` cookie
 *   (contract section 1). Login is the one exception, the server doesn't require it there.
 * - Errors are `FetchError`s; use `toProblem(error)` to read the `application/problem+json` body.
 * - A 401 from anything except `POST /auth/login` (and the `GET /auth/me` probe made while there
 *   is no session) ends the session: the auth store is cleared and the app goes to
 *   `/login?reason=session-ended` (ui-spec B5).
 */

const API_BASE = '/api/v1'
const UNSAFE_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE']
const CSRF_COOKIE = 'XSRF-TOKEN'
const CSRF_HEADER = 'X-XSRF-TOKEN'
const CSRF_EXEMPT_PATHS = ['/auth/login']
const SESSION_ENDED_ROUTE = '/login?reason=session-ended'

export function readCsrfToken(): string | null {
  if (!import.meta.client) return null
  const prefix = `${CSRF_COOKIE}=`
  const entry = document.cookie.split('; ').find(part => part.startsWith(prefix))
  return entry ? decodeURIComponent(entry.slice(prefix.length)) : null
}

/** The RFC 7807 body of a failed API call, or null for network errors and non-problem bodies. */
export function toProblem(error: unknown): Problem | null {
  const data = (error as FetchError | undefined)?.data as Partial<Problem> | undefined
  return data && typeof data === 'object' && typeof data.code === 'string' && typeof data.status === 'number'
    ? data as Problem
    : null
}

/** HTTP status of a failed call, or null when there was no response (network error). */
export function errorStatus(error: unknown): number | null {
  const e = error as FetchError | undefined
  return e?.response?.status ?? e?.statusCode ?? null
}

function pathOf(request: RequestInfo | URL): string {
  const raw = (typeof request === 'string' ? request : request instanceof URL ? request.pathname : request.url).split('?')[0] ?? ''
  // ofetch applies baseURL after onRequest but onResponseError may see either form: always compare
  // unprefixed paths such as `/auth/login`.
  return raw.startsWith(`${API_BASE}/`) ? raw.slice(API_BASE.length) : raw
}

export function useApi() {
  const nuxtApp = useNuxtApp()

  return $fetch.create({
    baseURL: API_BASE,
    credentials: 'same-origin',
    onRequest({ request, options }) {
      const method = (options.method ?? 'GET').toString().toUpperCase()
      if (!UNSAFE_METHODS.includes(method) || CSRF_EXEMPT_PATHS.includes(pathOf(request))) return
      const token = readCsrfToken()
      if (!token) return
      const headers = new Headers(options.headers)
      headers.set(CSRF_HEADER, token)
      options.headers = headers
    },
    onResponseError({ request, response }) {
      if (response.status !== 401) return
      const path = pathOf(request)
      if (path === '/auth/login') return
      const auth = useAuthStore()
      // The first /auth/me probe without a session is the normal "signed out" answer.
      if (path === '/auth/me' && !auth.session) return
      auth.clear()
      void nuxtApp.runWithContext(() => navigateTo(SESSION_ENDED_ROUTE, { replace: true }))
    }
  })
}
