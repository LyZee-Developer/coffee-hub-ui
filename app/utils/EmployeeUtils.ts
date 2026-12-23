import type { EmployeeListFilters, EmployeeListQuery } from '~/types/employee'

/**
 * Helpers for the Employee screens (Organisation management contract, Phase 4). Pure functions only.
 */

/** The filters when the page opens: everyone, no search. */
export function emptyEmployeeFilters(): EmployeeListFilters {
  return { q: '', roleId: null, branchId: null, status: 'all' }
}

/**
 * The GET /employees query for these filters. Empty filters are left out, so the server doesn't filter by them.
 * @example toEmployeeListQuery({ q: ' sok ', roleId: null, branchId: 2, status: 'active' }, 0, 20)
 * // { page: 0, size: 20, q: 'sok', branchId: 2, active: true }
 */
export function toEmployeeListQuery(filters: EmployeeListFilters, page: number, size: number): EmployeeListQuery {
  const query: EmployeeListQuery = { page, size }
  const search = filters.q.trim()
  if (search) query.q = search
  // typeof, not `!== null`: a cleared picker may hand back undefined.
  if (typeof filters.roleId === 'number') query.roleId = filters.roleId
  if (typeof filters.branchId === 'number') query.branchId = filters.branchId
  if (filters.status !== 'all') query.active = filters.status === 'active'
  return query
}

/**
 * True when any filter is set, so an empty list means "nothing matches" rather than "no employees yet".
 * @example hasEmployeeFilters(emptyEmployeeFilters()) // false
 */
export function hasEmployeeFilters(filters: EmployeeListFilters): boolean {
  const query = toEmployeeListQuery(filters, 0, 1)
  return query.q !== undefined || query.roleId !== undefined || query.branchId !== undefined || query.active !== undefined
}
