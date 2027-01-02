import { computed, ref, watch } from 'vue'
import { DEFAULT_PAGE_SIZE } from '~/constant/PaginationConstant'
import { getLastPageIndex, isPageOutOfRange, paginateList } from '~/utils/PaginationUtils'

/**
 * Paging for a list that is already complete in the browser (roles, permissions...), because its API has no pages.
 * Lists that the API pages (employees, branches...) keep their page in their store instead.
 *
 * @param items the whole list after search and filters
 * @param filters what the person searches or filters by; a change goes back to the first page
 * @example const { shownPage, showPage, changePageSize } = useListPaging(() => shownRoles.value, () => searchText.value)
 */
export function useListPaging<T>(items: () => readonly T[], filters: () => unknown) {
  /** 0-based, like the API's pages. */
  const pageIndex = ref(0)
  const pageSize = ref(DEFAULT_PAGE_SIZE)

  /** The page on screen. When the last row of the last page was removed, that page is gone: show the one before. */
  const shownPage = computed(() => {
    const page = paginateList(items(), pageIndex.value, pageSize.value)
    return isPageOutOfRange(page) ? paginateList(items(), getLastPageIndex(page), pageSize.value) : page
  })

  watch(filters, () => {
    pageIndex.value = 0
  })

  function showPage(page: number) {
    pageIndex.value = page
  }

  /** Another number of rows moves every row to another page, so it starts again at the first one. */
  function changePageSize(size: number) {
    pageSize.value = size
    pageIndex.value = 0
  }

  return { shownPage, showPage, changePageSize }
}
