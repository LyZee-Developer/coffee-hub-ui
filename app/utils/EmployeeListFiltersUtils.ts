import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import { toPositiveInteger } from './NumberUtils'
import { getFirstQueryValue } from './UrlUtils'
import type { EmployeeRole } from '~/types/auth'
import type { EmployeeListQuery, EmployeeSortField, EmployeeStatus } from '~/types/employee'
import type { EmployeeRoleFilter, EmployeeSort, EmployeeStatusFilter } from '~/components/employees/EmployeeToolbar.vue'

/**
 * The /employees filters, and how they travel between the URL and GET /api/v1/employees.
 * The URL keeps only non-default values so refresh and Back restore the view (ui-spec 6.4),
 * e.g. `/employees?role=CASHIER&page=2`. Broken URL values fall back to the default.
 */

/** Fixed page size, no size picker (ui-spec 6.3, Q7). */
export const EMPLOYEE_PAGE_SIZE = 20

/** Contract 3.2: the API refuses a longer search. */
const MAX_SEARCH_LENGTH = 100

const ROLES: EmployeeRole[] = ['OWNER', 'MANAGER', 'CASHIER']
const STATUSES: EmployeeStatus[] = ['ACTIVE', 'INACTIVE']
const SORT_FIELDS: EmployeeSortField[] = ['fullName', 'email', 'role', 'createdAt']
const SORTS: string[] = SORT_FIELDS.flatMap(field => [`${field},asc`, `${field},desc`])

export interface EmployeeListFilters {
  search: string
  role: EmployeeRoleFilter
  branchId: number | null
  status: EmployeeStatusFilter
  sort: EmployeeSort
  /** Zero-based, like the API. The URL shows it one-based: `?page=2` is the second page. */
  page: number
}

/** Default sort is name A-Z (contract 3.2). Written out here, not imported from the toolbar, to keep this file plain TS. */
export const DEFAULT_EMPLOYEE_FILTERS: EmployeeListFilters = {
  search: '',
  role: 'ALL',
  branchId: null,
  status: 'ALL',
  sort: 'fullName,asc',
  page: 0
}

/** Reads the filters from the page URL. */
export function readEmployeeFilters(query: LocationQuery): EmployeeListFilters {
  const role = getFirstQueryValue(query.role)
  const status = getFirstQueryValue(query.status)
  const sort = getFirstQueryValue(query.sort)
  const pageNumber = toPositiveInteger(getFirstQueryValue(query.page))

  return {
    search: getFirstQueryValue(query.search).trim().slice(0, MAX_SEARCH_LENGTH),
    role: isRole(role) ? role : DEFAULT_EMPLOYEE_FILTERS.role,
    branchId: toPositiveInteger(getFirstQueryValue(query.branch)),
    status: isStatus(status) ? status : DEFAULT_EMPLOYEE_FILTERS.status,
    sort: isSort(sort) ? sort : DEFAULT_EMPLOYEE_FILTERS.sort,
    page: pageNumber === null ? 0 : pageNumber - 1
  }
}

/** The page URL query for these filters, with only the values that differ from the default. */
export function toEmployeeRouteQuery(filters: EmployeeListFilters): LocationQueryRaw {
  const query: LocationQueryRaw = {}
  const search = filters.search.trim()

  if (search) query.search = search
  if (filters.role !== 'ALL') query.role = filters.role
  if (filters.branchId !== null) query.branch = String(filters.branchId)
  if (filters.status !== 'ALL') query.status = filters.status
  if (filters.sort !== DEFAULT_EMPLOYEE_FILTERS.sort) query.sort = filters.sort
  if (filters.page > 0) query.page = String(filters.page + 1)
  return query
}

/** The query for GET /api/v1/employees (contract 3.2). "All" filters are left out. */
export function toEmployeeApiQuery(filters: EmployeeListFilters): EmployeeListQuery {
  const query: EmployeeListQuery = { page: filters.page, size: EMPLOYEE_PAGE_SIZE, sort: filters.sort }
  const search = filters.search.trim()

  if (search) query.search = search
  if (filters.role !== 'ALL') query.role = filters.role
  if (filters.branchId !== null) query.branchId = filters.branchId
  if (filters.status !== 'ALL') query.status = filters.status
  return query
}

/** How many of role, branch and status are set: the count on the mobile "Filters" button. */
export function countActiveEmployeeFilters(filters: EmployeeListFilters): number {
  const activeFilters = [filters.role !== 'ALL', filters.branchId !== null, filters.status !== 'ALL']
  return activeFilters.filter(Boolean).length
}

/** True when a search or any filter narrows the list (decides "No employees match" vs "No other employees yet"). */
export function isEmployeeListNarrowed(filters: EmployeeListFilters): boolean {
  return filters.search.trim() !== '' || countActiveEmployeeFilters(filters) > 0
}

function isRole(value: string): value is EmployeeRole {
  return (ROLES as string[]).includes(value)
}

function isStatus(value: string): value is EmployeeStatus {
  return (STATUSES as string[]).includes(value)
}

function isSort(value: string): value is EmployeeSort {
  return SORTS.includes(value)
}
