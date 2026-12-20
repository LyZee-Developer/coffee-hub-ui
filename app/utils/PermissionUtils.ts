import type { EmployeeRole } from '~/types/auth'

/**
 * Role checks for SHOWING or HIDING things in the UI. They are not security: the API checks every
 * role on the server (`@PreAuthorize`) and answers 403 `ACCESS_DENIED` whatever the UI shows.
 * Only rules written in an approved contract belong here; add a new `can...` function when a feature's
 * contract defines one, rather than comparing role strings in components.
 * The role may be missing while the session loads, so every function accepts `null` / `undefined`
 * and then answers false.
 */

/** A role, or nothing while signed out or loading. */
export type MaybeRole = EmployeeRole | null | undefined

/**
 * True for the business owner.
 * @example isOwner(auth.session?.employee.role)
 */
export function isOwner(role: MaybeRole): boolean {
  return role === 'OWNER'
}

/**
 * True when the role is one of `allowedRoles`.
 * @example hasAnyRole(role, ['OWNER', 'MANAGER'])
 */
export function hasAnyRole(role: MaybeRole, allowedRoles: readonly EmployeeRole[]): boolean {
  return !!role && allowedRoles.includes(role)
}

/**
 * Who may open /employees and use the employee endpoints: the owner only (Feature 2 contract 3).
 * @example canManageEmployees(auth.session?.employee.role)
 */
export function canManageEmployees(role: MaybeRole): boolean {
  return isOwner(role)
}

/**
 * Who works in every branch without being assigned: the owner (Feature 2 contract 3.1, `branches` is [] for an owner).
 * @example hasAllBranchesAccess(employee.role) ? 'All branches' : branchNames
 */
export function hasAllBranchesAccess(role: MaybeRole): boolean {
  return isOwner(role)
}
