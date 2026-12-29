import { describe, expect, it } from 'vitest'
import { employeePhotoUrl, emptyEmployeeFilters, hasEmployeeFilters, toEmployeeListQuery } from '~/utils/EmployeeUtils'

describe('toEmployeeListQuery', () => {
  it('sends only the page and size when no filter is set', () => {
    expect(toEmployeeListQuery(emptyEmployeeFilters(), 0, 20)).toEqual({ page: 0, size: 20 })
  })

  it('trims the search and turns the status into active true / false', () => {
    const filters = { q: '  sok ', roleId: 3, branchId: 2, status: 'inactive' as const }
    expect(toEmployeeListQuery(filters, 1, 20)).toEqual({ page: 1, size: 20, q: 'sok', roleId: 3, branchId: 2, active: false })
  })

  it('leaves out a search of spaces only and a cleared picker', () => {
    const filters = { q: '   ', roleId: undefined as unknown as null, branchId: null, status: 'active' as const }
    expect(toEmployeeListQuery(filters, 0, 20)).toEqual({ page: 0, size: 20, active: true })
  })
})

describe('hasEmployeeFilters', () => {
  it('is false for the empty filters and true once any filter is set', () => {
    expect(hasEmployeeFilters(emptyEmployeeFilters())).toBe(false)
    expect(hasEmployeeFilters({ ...emptyEmployeeFilters(), q: 'sok' })).toBe(true)
    expect(hasEmployeeFilters({ ...emptyEmployeeFilters(), status: 'active' })).toBe(true)
  })
})

describe('employeePhotoUrl', () => {
  it('is the first image, at the address the browser can open', () => {
    const images = [{ id: 7, url: '/files/7/content', description: null }, { id: 3, url: '/files/3/content', description: null }]
    expect(employeePhotoUrl({ images })).toBe('/api/files/7/content')
  })

  it('is undefined for an employee without images', () => {
    expect(employeePhotoUrl({ images: [] })).toBeUndefined()
  })
})
