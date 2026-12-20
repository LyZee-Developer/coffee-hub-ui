import { describe, expect, it } from 'vitest'
import { isDeepEqual, isPlainObject, omit, pick, removeEmptyValues, typedKeys } from '~/utils/ObjectUtils'

describe('isPlainObject', () => {
  it('accepts {} objects only', () => {
    expect(isPlainObject({ a: 1 })).toBe(true)
    expect(isPlainObject(Object.create(null))).toBe(true)
    expect(isPlainObject([1])).toBe(false)
    expect(isPlainObject(new Date())).toBe(false)
    expect(isPlainObject(null)).toBe(false)
  })
})

describe('pick / omit', () => {
  const employee = { id: 1, name: 'Dara', password: 'secret' }

  it('keeps only the listed keys', () => {
    expect(pick(employee, ['id', 'name'])).toEqual({ id: 1, name: 'Dara' })
  })

  it('drops the listed keys and leaves the source alone', () => {
    expect(omit(employee, ['password'])).toEqual({ id: 1, name: 'Dara' })
    expect(employee.password).toBe('secret')
  })
})

describe('removeEmptyValues', () => {
  it('drops null, undefined and blank text but keeps 0 and false', () => {
    expect(removeEmptyValues({ search: ' ', role: 'CASHIER', page: 0, branchId: null, active: false, x: undefined }))
      .toEqual({ role: 'CASHIER', page: 0, active: false })
  })
})

describe('typedKeys', () => {
  it('lists own keys', () => {
    expect(typedKeys({ a: 1, b: 2 })).toEqual(['a', 'b'])
  })
})

describe('isDeepEqual', () => {
  it('compares nested values regardless of key order', () => {
    expect(isDeepEqual({ a: [1, { b: 2 }], c: 'x' }, { c: 'x', a: [1, { b: 2 }] })).toBe(true)
    expect(isDeepEqual(new Date(5), new Date(5))).toBe(true)
    expect(isDeepEqual(Number.NaN, Number.NaN)).toBe(true)
  })

  it('spots differences in value, type and shape', () => {
    expect(isDeepEqual({ a: 1 }, { a: '1' })).toBe(false)
    expect(isDeepEqual([1, 2], [1, 2, 3])).toBe(false)
    expect(isDeepEqual({ a: 1 }, { a: 1, b: undefined })).toBe(false)
    expect(isDeepEqual([], {})).toBe(false)
  })
})
