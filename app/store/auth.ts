import { defineStore } from 'pinia'
import type { LoginRequest, SessionResponse } from '~/types/auth'
import { useAuthService } from '~/service/auth'
import { useEmployeeService } from '~/service/employee'
import { useUserAccountService } from '~/service/userAccount'
import type { StorageArea } from '~/utils/StorageUtils'

/**
 * TEMPORARY (owner's choice 2026-12-23): while sign-in security is paused the server has no session cookie and
 * no GET /auth/me, so the login answer is kept in this tab's sessionStorage to survive a page refresh.
 * It holds no password or token. Closing the tab signs the person out. Remove this (and go back to
 * GET /auth/me) when the httpOnly cookie sign-in comes back.
 */
const SAVED_SESSION_KEY = 'session'
const SAVED_SESSION_AREA: StorageArea = 'session'

/** idle = not asked yet for this person. */
export type PermissionsStatus = 'idle' | 'loading' | 'ready' | 'error'

export const useAuthStore = defineStore('auth', () => {
  const state = reactive({
    session: null as SessionResponse | null,
    loaded: false,
    loadFailed: false,
    /** The permission codes of the signed-in person. Empty until loaded, so a locked module never opens by mistake. */
    permissions: [] as string[],
    permissionsStatus: 'idle' as PermissionsStatus
  })

  const isSignedIn = computed(() => state.session !== null)
  const currentBranch = computed(() => state.session?.currentBranch ?? null)
  /** The signed-in person's photo for the top bar and the side menu; undefined = none, so their first letters show. */
  const photoUrl = computed(() => {
    // `?? []`: a sign-in saved in this tab before the server sent images has no list.
    const images = state.session?.employee.images ?? []
    return employeePhotoUrl({ images })
  })

  function clear() {
    setSession(null)
    state.loadFailed = false
  }

  /** Restores the signed-in person after a refresh from this tab's saved login answer (see SAVED_SESSION_KEY). */
  function restoreSession() {
    const saved = readStorage<unknown>(SAVED_SESSION_KEY, null, SAVED_SESSION_AREA)
    // A broken or outdated saved value counts as signed out, so the person just signs in again.
    setSession(isSavedSession(saved) ? saved : null)
    state.loadFailed = false
    state.loaded = true
  }

  async function login(credentials: LoginRequest) {
    const response = await useAuthService().login(credentials)
    setSession(response)
    state.loaded = true
    state.loadFailed = false
    await loadPermissions()
    return response
  }

  /**
   * Asks the server what the signed-in person may do (user-account-api-requests.md, section 9). Runs after sign-in and
   * after a page refresh. A failure doesn't stop the sign-in: the modules stay locked and the layout offers "Try again".
   */
  async function loadPermissions() {
    const employeeId = signedInEmployee().id
    state.permissionsStatus = 'loading'
    try {
      state.permissions = await useUserAccountService().getPermissions(employeeId)
      state.permissionsStatus = 'ready'
    } catch {
      state.permissions = []
      state.permissionsStatus = 'error'
    }
  }

  /**
   * Gets the signed-in person's images again after their photo was changed on the Employees page.
   * After sign-in this isn't needed: the sign-in answer has them.
   */
  async function reloadPhoto() {
    const employeeId = signedInEmployee().id
    try {
      const { images } = await useEmployeeService().get(employeeId)
      // Someone else may have signed in while this request was running.
      if (state.session?.employee.id !== employeeId) return
      setSession({ ...state.session, employee: { ...state.session.employee, images } })
    } catch {
      // Only decoration: the new photo shows after the next sign-in, so no message is needed.
    }
  }

  /**
   * Changes the signed-in employee's own password after checking the current one.
   * TEMPORARY (owner 2026-12-23, "design in ui"): "change your own password" (PUT /auth/password, contract 5.7)
   * waits for sign-in security, so the current password is checked by signing in again (POST /auth/login),
   * and the new one is saved with the owner reset (contract 5.4). A wrong current password therefore counts
   * toward the 5-try lock. Replace both calls with 5.7 when it is built.
   */
  async function changeOwnPassword(currentPassword: string, newPassword: string) {
    const employee = signedInEmployee()
    await useAuthService().login({ username: employee.username, password: currentPassword })
    await useUserAccountService().resetPassword(employee.id, newPassword)
  }

  /** "Forgot my current password": sets a new one without the old one (contract 5.4; also removes a lock). */
  async function resetOwnPassword(newPassword: string) {
    await useUserAccountService().resetPassword(signedInEmployee().id, newPassword)
  }

  async function selectBranch(branchId: number) {
    setSession(await useAuthService().selectCurrentBranch(branchId))
  }

  async function logout() {
    const service = useAuthService()
    try {
      await service.logout()
    } catch {
      // The paused server has no /auth/logout (404). Signing out on this device is what matters, so go on.
    } finally {
      clear()
      state.loaded = true
    }
  }

  /** The signed-in employee. Pages that change a password are behind the sign-in guard, so this only fails on a bug. */
  function signedInEmployee() {
    if (!state.session) throw new Error('Nobody is signed in.')
    return state.session.employee
  }

  /** The one place that changes the session, so the saved copy always matches what is on screen. */
  function setSession(session: SessionResponse | null) {
    // Another person (or nobody): the old permissions must not stay.
    if (session?.employee.id !== state.session?.employee.id) {
      state.permissions = []
      state.permissionsStatus = 'idle'
    }
    state.session = session
    if (session) {
      writeStorage(SAVED_SESSION_KEY, session, SAVED_SESSION_AREA)
    } else {
      removeStorage(SAVED_SESSION_KEY, SAVED_SESSION_AREA)
    }
  }

  return { ...toRefs(state), isSignedIn, currentBranch, photoUrl, clear, restoreSession, login, loadPermissions, reloadPhoto, changeOwnPassword, resetOwnPassword, selectBranch, logout }
})
