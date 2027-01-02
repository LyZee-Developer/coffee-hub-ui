import { describe, expect, it } from 'vitest'
import {
  defaultEmployeeReportFilters,
  employeeReportFileName,
  hasEmployeeReportFilters,
  nextEmployeeReportSort,
  toEmployeeReportQuery
} from '~/utils/EmployeeReportUtils'

const BY_CODE = { field: 'employeeCode', descending: false } as const

describe('toEmployeeReportQuery', () => {
  it('asks for every active employee by code when the report opens', () => {
    expect(toEmployeeReportQuery(defaultEmployeeReportFilters(), BY_CODE)).toEqual({ active: true, sort: 'employeeCode,asc' })
  })

  it('sends every chosen filter and the direction', () => {
    const filters = { q: ' sok ', roleId: 3, branchId: 2, status: 'inactive' as const }
    expect(toEmployeeReportQuery(filters, { field: 'hireDate', descending: true }))
      .toEqual({ q: 'sok', roleId: 3, branchId: 2, active: false, sort: 'hireDate,desc' })
  })
})

describe('hasEmployeeReportFilters', () => {
  it('is false when the report opens and true once any filter is changed', () => {
    const opened = defaultEmployeeReportFilters()
    expect(hasEmployeeReportFilters(opened)).toBe(false)
    expect(hasEmployeeReportFilters({ ...opened, q: 'sok' })).toBe(true)
    expect(hasEmployeeReportFilters({ ...opened, status: 'inactive' })).toBe(true)
  })
})

describe('nextEmployeeReportSort', () => {
  it('turns the same column around and starts another column from the smallest', () => {
    expect(nextEmployeeReportSort(BY_CODE, 'employeeCode')).toEqual({ field: 'employeeCode', descending: true })
    expect(nextEmployeeReportSort({ field: 'employeeCode', descending: true }, 'employeeCode')).toEqual(BY_CODE)
    expect(nextEmployeeReportSort({ field: 'employeeCode', descending: true }, 'fullName')).toEqual({ field: 'fullName', descending: false })
  })
})

describe('employeeReportFileName', () => {
  it('has the day it was made', () => {
    expect(employeeReportFileName(new Date(2026, 11, 31))).toBe('employee-report-2026-12-31.xlsx')
  })
})
