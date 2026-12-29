import { useAuthStore } from '~/store/auth'
import { API_BASE } from '~/constant/ApiConstant'
import type { FetchError } from 'ofetch'
import type { ApiSuccess, Problem } from '~/types/problem'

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

export function toProblem(error: unknown): Problem | null {
  const body = (error as FetchError | undefined)?.data as Partial<Problem> | undefined
  return body && typeof body === 'object' && body.status === 'error' && typeof body.code === 'string'
    ? body as Problem
    : null
}

function isSuccessBody(body: unknown): body is ApiSuccess<unknown> {
  return typeof body === 'object' && body !== null && (body as ApiSuccess<unknown>).status === 'success'
    && 'data' in body
}

export function errorStatus(error: unknown): number | null {
  const e = error as FetchError | undefined
  return e?.response?.status ?? e?.statusCode ?? null
}

function pathOf(request: RequestInfo | URL): string {
  const raw = (typeof request === 'string' ? request : request instanceof URL ? request.pathname : request.url).split('?')[0] ?? ''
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
    onResponse({ response }) {
      if (response.ok && isSuccessBody(response._data)) response._data = response._data.data
    },
    onResponseError({ request, response }) {
      if (response.status !== 401) return
      const path = pathOf(request)
      if (path === '/auth/login') return
      const auth = useAuthStore()
      if (path === '/auth/me' && !auth.session) return
      auth.clear()
      void nuxtApp.runWithContext(() => navigateTo(SESSION_ENDED_ROUTE, { replace: true }))
    }
  })
}
