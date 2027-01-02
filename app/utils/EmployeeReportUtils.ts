import { toIsoDate } from './DateUtils'
import { toEmployeeFilterQuery } from './EmployeeUtils'
import { EMPLOYEE_EXPORT_FILE_NAME } from '~/constant/EmployeeReportConstant'
import type { EmployeeFilterQuery } from '~/types/employee'
import type { EmployeeReportFilters, EmployeeReportSort, EmployeeReportSortField } from '~/types/employeeReport'

/**
 * Helpers for the Employee Report. Pure functions only.
 */

/** The filters when the report opens: every active employee. */
export function defaultEmployeeReportFilters(): EmployeeReportFilters {
  return { q: '', roleId: null, branchId: null, status: 'active' }
}

/**
 * The filters and order as the API wants them. The list and the Excel export both use this, so the file always has
 * the same employees as the screen.
 * @example toEmployeeReportQuery(defaultEmployeeReportFilters(), { field: 'fullName', descending: true })
 * // { active: true, sort: 'fullName,desc' }
 */
export function toEmployeeReportQuery(filters: EmployeeReportFilters, sort: EmployeeReportSort): EmployeeFilterQuery {
  const direction = sort.descending ? 'desc' : 'asc'
  return { ...toEmployeeFilterQuery(filters), sort: `${sort.field},${direction}` }
}

/**
 * True when a filter differs from how the report opens, so an empty report means "nothing matches".
 * @example hasEmployeeReportFilters(defaultEmployeeReportFilters()) // false
 */
export function hasEmployeeReportFilters(filters: EmployeeReportFilters): boolean {
  const { active, ...otherFilters } = toEmployeeFilterQuery(filters)
  return active === false || Object.keys(otherFilters).length > 0
}

/**
 * The order after a click on a column heading: the same column turns around, another one starts from the smallest.
 * @example nextEmployeeReportSort({ field: 'fullName', descending: false }, 'fullName') // { field: 'fullName', descending: true }
 */
export function nextEmployeeReportSort(current: EmployeeReportSort, field: EmployeeReportSortField): EmployeeReportSort {
  return { field, descending: current.field === field && !current.descending }
}

/**
 * Name of the downloaded Excel file, with the day it was made.
 * @example employeeReportFileName(new Date(2026, 11, 31)) // 'employee-report-2026-12-31.xlsx'
 */
export function employeeReportFileName(day: Date): string {
  return `${EMPLOYEE_EXPORT_FILE_NAME}-${toIsoDate(day)}.xlsx`
}
