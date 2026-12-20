import { describe, expect, it } from 'vitest'
import {
  DEFAULT_EMPLOYEE_FILTERS,
  readEmployeeFilters,
  toEmployeeApiQuery,
  toEmployeeRouteQuery
} from '~/utils/EmployeeListFiltersUtils'
import { personInitials } from '~/utils/EmployeeDisplayUtils'

// Existing helpers that now reuse the shared utils: their behaviour must not change.

describe('readEmployeeFilters', () => {
  it('reads valid values; the URL page is one-based', () => {
    expect(readEmployeeFilters({ role: 'CASHIER', branch: '7', status: 'INACTIVE', sort: 'email,desc', page: '2', search: ' dara ' }))
      .toEqual({ search: 'dara', role: 'CASHIER', branchId: 7, status: 'INACTIVE', sort: 'email,desc', page: 1 })
  })

  it('falls back to defaults for broken values', () => {
    expect(readEmployeeFilters({ role: 'BOSS', branch: 'abc', status: 'x', sort: 'name', page: '0' }))
      .toEqual(DEFAULT_EMPLOYEE_FILTERS)
  })

  it('uses the first value of a repeated key', () => {
    expect(readEmployeeFilters({ page: ['3', '9'] }).page).toBe(2)
  })
})

describe('route and API queries', () => {
  const filters = { ...DEFAULT_EMPLOYEE_FILTERS, role: 'MANAGER' as const, page: 1 }

  it('writes only non-default values to the URL', () => {
    expect(toEmployeeRouteQuery(filters)).toEqual({ role: 'MANAGER', page: '2' })
    expect(toEmployeeRouteQuery(DEFAULT_EMPLOYEE_FILTERS)).toEqual({})
  })

  it('builds the API query with a zero-based page and size 20', () => {
    expect(toEmployeeApiQuery(filters)).toEqual({ page: 1, size: 20, sort: 'fullName,asc', role: 'MANAGER' })
  })
})

describe('personInitials', () => {
  it('still gives first and last initials', () => {
    expect(personInitials('Dara Lim')).toBe('DL')
  })
})
