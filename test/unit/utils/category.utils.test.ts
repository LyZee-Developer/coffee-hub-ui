import { describe, expect, it } from 'vitest'
import { categorySaveErrorKeys, categoryStatusErrorKey } from '~/utils/CategoryErrorUtils'
import { emptyCategoryFilters, hasCategoryFilters, toCategoryListQuery } from '~/utils/CategoryUtils'
import type { Problem, ProblemCode } from '~/types/problem'

/** A fake error body as the API sends it. */
function problem(code: ProblemCode, errors: Problem['errors'] = []): Problem {
  return { status: 'error', message: 'Server text', timestamp: '2027-01-02T00:00:00Z', code, errors, data: null }
}

describe('toCategoryListQuery', () => {
  it('asks for active categories and leaves an empty search out', () => {
    expect(toCategoryListQuery(emptyCategoryFilters(), 0, 10)).toEqual({ page: 0, size: 10, active: true })
  })

  it('sends the trimmed search and asks for turned-off categories', () => {
    expect(toCategoryListQuery({ q: ' cof ', status: 'inactive' }, 2, 20)).toEqual({ page: 2, size: 20, active: false, q: 'cof' })
  })
})

describe('hasCategoryFilters', () => {
  it('is false when the page opens and for a search of only spaces', () => {
    expect(hasCategoryFilters(emptyCategoryFilters())).toBe(false)
    expect(hasCategoryFilters({ q: '  ', status: 'active' })).toBe(false)
  })

  it('is true for a search or the turned-off list', () => {
    expect(hasCategoryFilters({ q: 'tea', status: 'active' })).toBe(true)
    expect(hasCategoryFilters({ q: '', status: 'inactive' })).toBe(true)
  })
})

describe('categorySaveErrorKeys', () => {
  it('marks only known form fields on a validation error, with a banner', () => {
    const result = categorySaveErrorKeys(problem('VALIDATION_FAILED', [
      { field: 'sortOrder', message: 'negative' },
      { field: 'somethingElse', message: 'x' }
    ]))
    expect(result).toEqual({
      fields: [{ name: 'sortOrder', messageKey: 'categories.errors.invalidField' }],
      bannerKey: 'categories.errors.checkFields'
    })
  })

  it('shows only a banner for a missing category and for network errors', () => {
    expect(categorySaveErrorKeys(problem('NOT_FOUND'))).toEqual({ fields: [], bannerKey: 'categories.errors.notFound' })
    expect(categorySaveErrorKeys(null)).toEqual({ fields: [], bannerKey: 'categories.errors.saveFailed' })
  })
})

describe('categoryStatusErrorKey', () => {
  it('explains a category that still has products, and one that is gone', () => {
    expect(categoryStatusErrorKey(problem('CATEGORY_IN_USE'))).toBe('categories.errors.inUse')
    expect(categoryStatusErrorKey(problem('NOT_FOUND'))).toBe('categories.errors.notFound')
  })

  it('falls back to a general message for anything else', () => {
    expect(categoryStatusErrorKey(null)).toBe('categories.errors.statusFailed')
  })
})
