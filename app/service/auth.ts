import type { CurrentBranchRequest, LoginRequest, SessionResponse } from '~/types/auth'

/**
 * HTTP calls for /auth/** (Organisation api-contract). One function per action. Stateless: no store, no navigation.
 * On failure each function throws the FetchError from `useApi()` (401/CSRF handling lives there).
 * Call it inside store actions, not at module level.
 */
export function useAuthService() {
  const api = useApi()

  /** Asks who is signed in (answers 401 when nobody is). GET /auth/me. Not called while sign-in security is paused (store/auth.ts). */
  function getSession() {
    return api<SessionResponse>('/auth/me')
  }

  /** Signs in with username and password; the server sets the session cookie. POST /auth/login */
  function login(credentials: LoginRequest) {
    return api<SessionResponse>('/auth/login', { method: 'POST', body: credentials })
  }

  /** Chooses the branch the employee works in now. PUT /auth/current-branch */
  function selectCurrentBranch(branchId: number) {
    const body: CurrentBranchRequest = { branchId }
    return api<SessionResponse>('/auth/current-branch', { method: 'PUT', body })
  }

  /** Signs out; the server clears the session cookie. POST /auth/logout */
  function logout() {
    return api('/auth/logout', { method: 'POST' })
  }

  return {
    getSession,
    login,
    selectCurrentBranch,
    logout
  }
}
