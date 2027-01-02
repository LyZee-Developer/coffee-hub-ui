import type { EmployeeListFilters } from './employee'

/** Employee Report types, mirroring docs/features/04-organisation/employee-report-api-requests.md. */

/** The filters above the report. There is no "all statuses": the API returns active or inactive employees, never both. */
export interface EmployeeReportFilters extends Omit<EmployeeListFilters, 'status'> {
  status: 'active' | 'inactive'
}

/** Columns the API can sort by. */
export type EmployeeReportSortField = 'employeeCode' | 'fullName' | 'hireDate'

export interface EmployeeReportSort {
  field: EmployeeReportSortField
  descending: boolean
}
