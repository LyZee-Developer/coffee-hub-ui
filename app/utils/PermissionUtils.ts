/**
 * Role checks for SHOWING or HIDING things in the UI. They are not security: the API checks every
 * role on the server (`@PreAuthorize`) and answers 403 `ACCESS_DENIED` whatever the UI shows.
 * Only rules written in an approved contract belong here; add a new `can...` function when a feature's
 * contract defines one, rather than comparing role codes in components.
 * The role may be missing while the session loads, so every function accepts `null` / `undefined`
 * and then answers false.
 */

/** A role code (`session.employee.role.code`, e.g. 'OWNER'), or nothing while signed out or loading. */
export type MaybeRole = string | null | undefined

/** Code of the business owner's role (roles.code in the Organisation tables). */
const OWNER_ROLE_CODE = 'OWNER'

/**
 * Role checks are paused with sign-in security (owner's choice 2026-12-20), and the menu follows that:
 * every role sees the owner's pages for now (owner's choice 2026-12-23). Set to false when security comes back.
 */
const ROLE_CHECKS_PAUSED = true

/**
 * True for the business owner.
 * @example isOwner(auth.session?.employee.role.code)
 */
export function isOwner(role: MaybeRole): boolean {
  return role === OWNER_ROLE_CODE
}

/**
 * True when the role may open the owner's pages (Dashboard, HR, Employee Report). Every role may while
 * role checks are paused (ROLE_CHECKS_PAUSED); after that, only the owner.
 * @example canOpenOwnerPages(auth.session?.employee.role.code)
 */
export function canOpenOwnerPages(role: MaybeRole): boolean {
  return ROLE_CHECKS_PAUSED || isOwner(role)
}

/**
 * True when the role is one of `allowedRoles`.
 * @example hasAnyRole(role, ['OWNER', 'MANAGER'])
 */
export function hasAnyRole(role: MaybeRole, allowedRoles: readonly string[]): boolean {
  return !!role && allowedRoles.includes(role)
}

/**
 * Who works in every branch without being assigned: the owner (Organisation contract, SessionResponse: an OWNER gets every active branch).
 * @example hasAllBranchesAccess(employee.role.code) ? 'All branches' : branchNames
 */
export function hasAllBranchesAccess(role: MaybeRole): boolean {
  return isOwner(role)
}
