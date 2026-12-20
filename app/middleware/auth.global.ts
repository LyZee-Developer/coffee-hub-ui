import { OWNER_ONLY_LINKS } from '~/constant/NavigationConstant'
import { useAuthStore } from '~/store/auth'
/**
 * Route guard (Feature 1 part B). Restores the session once with GET /auth/me, then:
 * - signed out: everything except /login goes to /login;
 * - signed in on /login: go to /employees (owner's choice 2026-12-13; non-owners are sent on below);
 * - / needs a current branch.
 * If /auth/me failed for a non-401 reason (network, 5xx) the pages show their own retry state.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore()
  if (!auth.loaded) await auth.fetchMe()

  if (!auth.session) {
    if (to.path === '/login' || auth.loadFailed) return
    return navigateTo('/login', { replace: true })
  }

  if (to.path === '/login') {
    return navigateTo(AFTER_LOGIN_PATH, { replace: true })
  }
  if (to.path === '/' && !auth.currentBranch) {
    return navigateTo('/select-branch', { replace: true })
  }
  // Only the owner manages employees. Others never saw a link, so they go home without a message
  // (Feature 2 ui-spec 2). The page is business-wide, so it needs no current branch (ui-spec 11a Q10).
  if (to.path === '/employees' && auth.session.employee.role !== 'OWNER') {
    return navigateTo('/', { replace: true })
  }
  // The Dashboard, HR and Employee Report pages are owner only too, the same as Employees (OWNER_ONLY_LINKS).
  const isOwnerOnlyPage = OWNER_ONLY_LINKS.some(link => isInLinkSection(link, to.path))
  if (isOwnerOnlyPage && auth.session.employee.role !== 'OWNER') {
    return navigateTo('/', { replace: true })
  }
})
