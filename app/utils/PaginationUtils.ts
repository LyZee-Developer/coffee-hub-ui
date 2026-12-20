import type { PageResponse } from '~/types/employee'

/**
 * Helpers for the API's pages (`PageResponse`). The API counts pages from 0; people and URLs count from 1
 * (`?page=2` is the API's page 1).
 */

/**
 * Pages needed for `totalElements` rows.
 * @example getTotalPages(41, 20) // 3
 */
export function getTotalPages(totalElements: number, size: number): number {
  if (size < 1) return 0
  return Math.ceil(totalElements / size)
}

/**
 * The API's 0-based page from a 1-based page number (anything below 1 becomes page 0).
 * @example toApiPage(2) // 1
 */
export function toApiPage(pageNumber: number): number {
  return Math.max(0, Math.floor(pageNumber) - 1)
}

/**
 * The 1-based page number to show for the API's 0-based page.
 * @example toPageNumber(0) // 1
 */
export function toPageNumber(apiPage: number): number {
  return apiPage + 1
}

/**
 * True when there is a page after this one.
 */
export function hasNextPage(page: Pick<PageResponse<unknown>, 'page' | 'totalPages'>): boolean {
  return page.page + 1 < page.totalPages
}

/**
 * True when there is a page before this one.
 */
export function hasPreviousPage(page: Pick<PageResponse<unknown>, 'page'>): boolean {
  return page.page > 0
}

/**
 * True when the page asked for no longer exists (e.g. the last row of the last page was removed): load the last page.
 * @example if (isPageOutOfRange(result)) loadPage(getLastPageIndex(result))
 */
export function isPageOutOfRange(page: Pick<PageResponse<unknown>, 'page' | 'totalPages'>): boolean {
  return page.page > 0 && page.page >= page.totalPages
}

/**
 * The 0-based index of the last page (0 when there are no rows).
 */
export function getLastPageIndex(page: Pick<PageResponse<unknown>, 'totalPages'>): number {
  return Math.max(0, page.totalPages - 1)
}

/**
 * Which rows are shown, 1-based, for text like "21–40 of 41". Both are 0 when there are no rows.
 * @example getShownRange({ page: 1, size: 20, totalElements: 41 }) // { from: 21, to: 40 }
 */
export function getShownRange(page: Pick<PageResponse<unknown>, 'page' | 'size' | 'totalElements'>): { from: number, to: number } {
  if (page.totalElements === 0) return { from: 0, to: 0 }
  const from = page.page * page.size + 1
  return { from, to: Math.min(from + page.size - 1, page.totalElements) }
}

/**
 * An empty page, e.g. the starting value of a store before the first load.
 */
export function emptyPage<T>(size: number, page = 0): PageResponse<T> {
  return { content: [], page, size, totalElements: 0, totalPages: 0 }
}

/**
 * One page of a list that is already in the browser (short lists only; big lists are paged by the API).
 * @example paginateList(branches, 0, 10)
 */
export function paginateList<T>(items: readonly T[], page: number, size: number): PageResponse<T> {
  const start = page * size
  return {
    content: items.slice(start, start + size),
    page,
    size,
    totalElements: items.length,
    totalPages: getTotalPages(items.length, size)
  }
}
