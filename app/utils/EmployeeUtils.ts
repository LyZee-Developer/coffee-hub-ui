import { apiFileUrl } from './UrlUtils'
import type { EmployeeFilterQuery, EmployeeListFilters, EmployeeListQuery, EmployeeResponse } from '~/types/employee'

/**
 * Helpers for the Employee screens (Organisation management contract, Phase 4). Pure functions only.
 */

/**
 * Address of the employee's photo (their first image), or undefined when they have none: the avatar then shows
 * their first letters.
 * @example employeePhotoUrl(employee) // '/api/files/7/content'
 */
export function employeePhotoUrl(employee: Pick<EmployeeResponse, 'images'>): string | undefined {
  const photo = employee.images[0]
  return photo ? apiFileUrl(photo.url) : undefined
}

/** The filters when the page opens: everyone, no search. */
export function emptyEmployeeFilters(): EmployeeListFilters {
  return { q: '', roleId: null, branchId: null, status: 'all' }
}

/**
 * The filters as the API wants them. Empty filters are left out, so the server doesn't filter by them.
 * @example toEmployeeFilterQuery({ q: ' sok ', roleId: null, branchId: 2, status: 'active' })
 * // { q: 'sok', branchId: 2, active: true }
 */
export function toEmployeeFilterQuery(filters: EmployeeListFilters): EmployeeFilterQuery {
  const query: EmployeeFilterQuery = {}
  const search = filters.q.trim()
  if (search) query.q = search
  // typeof, not `!== null`: a cleared picker may hand back undefined.
  if (typeof filters.roleId === 'number') query.roleId = filters.roleId
  if (typeof filters.branchId === 'number') query.branchId = filters.branchId
  if (filters.status !== 'all') query.active = filters.status === 'active'
  return query
}

/**
 * The GET /employees query for one page (0-based) of these filters.
 * @example toEmployeeListQuery(emptyEmployeeFilters(), 0, 20) // { page: 0, size: 20 }
 */
export function toEmployeeListQuery(filters: EmployeeListFilters, page: number, size: number): EmployeeListQuery {
  return { page, size, ...toEmployeeFilterQuery(filters) }
}

/**
 * True when any filter is set, so an empty list means "nothing matches" rather than "no employees yet".
 * @example hasEmployeeFilters(emptyEmployeeFilters()) // false
 */
export function hasEmployeeFilters(filters: EmployeeListFilters): boolean {
  return Object.keys(toEmployeeFilterQuery(filters)).length > 0
}
