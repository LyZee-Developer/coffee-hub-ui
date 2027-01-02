import type { CategoryListFilters, CategoryListQuery } from '~/types/category'

/** Helpers for the Category page. Pure functions only. */

/** The filters when the page opens: active categories, no search. */
export function emptyCategoryFilters(): CategoryListFilters {
  return { q: '', status: 'active' }
}

/**
 * The GET /categories query for one page (0-based) of these filters. An empty search is left out.
 * @example toCategoryListQuery({ q: ' cof ', status: 'active' }, 0, 10) // { page: 0, size: 10, active: true, q: 'cof' }
 */
export function toCategoryListQuery(filters: CategoryListFilters, page: number, size: number): CategoryListQuery {
  const query: CategoryListQuery = { page, size, active: filters.status === 'active' }
  const search = filters.q.trim()
  if (search) query.q = search
  return query
}

/**
 * True when the person searches or looks at turned-off categories, so an empty list means "nothing matches"
 * rather than "no categories yet".
 * @example hasCategoryFilters(emptyCategoryFilters()) // false
 */
export function hasCategoryFilters(filters: CategoryListFilters): boolean {
  return filters.q.trim() !== '' || filters.status !== 'active'
}
