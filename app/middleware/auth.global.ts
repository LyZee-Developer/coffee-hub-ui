import { OWNER_ONLY_LINKS } from '~/constant/NavigationConstant'
import { useAuthStore } from '~/store/auth'
/**
 * Route guard (Feature 1 part B). Restores the session once (from this tab's saved login answer while sign-in
 * security is paused, see store/auth.ts), then:
 * - signed out: everything except /login goes to /login;
 * - signed in on /login: go to Home `/` (AFTER_LOGIN_PATH, owner's choice 2026-12-21);
 * - owner-only pages send everyone else to Home;
 * - pages the person has no permission for go to /no-access (NavigationUtils isPathLocked).
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore()
  if (!auth.loaded) auth.restoreSession()

  if (!auth.session) {
    if (to.path === '/login' || auth.loadFailed) return
    return navigateTo('/login', { replace: true })
  }

  if (to.path === '/login') {
    return navigateTo(AFTER_LOGIN_PATH, { replace: true })
  }
  // No "Home needs a current branch" rule for now: choosing a branch (PUT /auth/current-branch) is paused with
  // sign-in security (owner's choice 2026-12-21), so Home opens without one. Bring the rule back with the branch picker.
  // The Dashboard, HR (Employees included) and Employee Report pages are the owner's (OWNER_ONLY_LINKS).
  // Others never saw a link, so they go home without a message. While role checks are paused every role may
  // open them (canOpenOwnerPages).
  const isOwnerOnlyPage = OWNER_ONLY_LINKS.some(link => isInLinkSection(link, to.path))
  if (isOwnerOnlyPage && !canOpenOwnerPages(auth.session.employee.role?.code)) {
    return navigateTo('/', { replace: true })
  }

  // After a refresh the permissions are gone, so ask again before deciding. After sign-in they are already here.
  if (auth.permissionsStatus === 'idle') await auth.loadPermissions()
  if (isPathLocked(to.path, auth.permissions)) {
    return navigateTo(NO_ACCESS_PATH, { replace: true })
  }
})
