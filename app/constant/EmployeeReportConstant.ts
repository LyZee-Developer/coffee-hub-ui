import type { EmployeeReportFilters, EmployeeReportSortField } from '~/types/employeeReport'

export const EMPLOYEE_REPORT_SORT_FIELDS: readonly EmployeeReportSortField[] = ['employeeCode', 'fullName', 'hireDate']

export const EMPLOYEE_REPORT_STATUS_FILTERS: { value: EmployeeReportFilters['status'], labelKey: string }[] = [
  { value: 'active', labelKey: 'employees.status.active' },
  { value: 'inactive', labelKey: 'employees.status.inactive' }
]

/** The server refuses to export more employees than this. */
export const EMPLOYEE_EXPORT_MAX_ROWS = 10_000

/** Start of the downloaded file's name; the date and .xlsx come after it. */
export const EMPLOYEE_EXPORT_FILE_NAME = 'employee-report'
