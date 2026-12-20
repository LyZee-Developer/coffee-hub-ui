import { describe, expect, it } from 'vitest'
import { appendQuery, buildQueryString, getFirstQueryValue, isSafeRedirectPath, joinUrl } from '~/utils/UrlUtils'

describe('getFirstQueryValue', () => {
  it('reads single, repeated and missing keys', () => {
    expect(getFirstQueryValue('2')).toBe('2')
    expect(getFirstQueryValue(['1', '2'])).toBe('1')
    expect(getFirstQueryValue(undefined)).toBe('')
    expect(getFirstQueryValue(null)).toBe('')
    expect(getFirstQueryValue([])).toBe('')
  })
})

describe('buildQueryString', () => {
  it('skips empty values and encodes the rest', () => {
    expect(buildQueryString({ role: 'CASHIER', page: 2, search: '', branch: null, x: undefined })).toBe('?role=CASHIER&page=2')
    expect(buildQueryString({ search: 'dara lim&co' })).toBe('?search=dara+lim%26co')
  })

  it('repeats keys for arrays and returns empty text when nothing is left', () => {
    expect(buildQueryString({ id: [1, 2] })).toBe('?id=1&id=2')
    expect(buildQueryString({ search: '  ' })).toBe('')
  })
})

describe('appendQuery', () => {
  it('merges with an existing query, new values win', () => {
    expect(appendQuery('/employees?page=2', { role: 'CASHIER' })).toBe('/employees?page=2&role=CASHIER')
    expect(appendQuery('/employees?page=2', { page: 3 })).toBe('/employees?page=3')
    expect(appendQuery('/employees', {})).toBe('/employees')
  })
})

describe('joinUrl', () => {
  it('puts exactly one slash between parts', () => {
    expect(joinUrl('/api/v1/', '/employees', '21')).toBe('/api/v1/employees/21')
    expect(joinUrl('/api/v1', '', 'employees')).toBe('/api/v1/employees')
  })
})

describe('isSafeRedirectPath', () => {
  it('allows paths inside the app', () => {
    expect(isSafeRedirectPath('/employees?page=2')).toBe(true)
    expect(isSafeRedirectPath('/')).toBe(true)
  })

  it('blocks other sites and tricks', () => {
    expect(isSafeRedirectPath('https://evil.example')).toBe(false)
    expect(isSafeRedirectPath('//evil.example')).toBe(false)
    expect(isSafeRedirectPath('/\\evil.example')).toBe(false)
    expect(isSafeRedirectPath('/\t/evil.example')).toBe(false)
    expect(isSafeRedirectPath('employees')).toBe(false)
    expect(isSafeRedirectPath('')).toBe(false)
    expect(isSafeRedirectPath(null)).toBe(false)
  })
})
