import { defineStore } from 'pinia'
import { DEFAULT_PAGE_SIZE } from '~/constant/PaginationConstant'
import { useCategoryService } from '~/service/category'
import type { CategoryListFilters, CategoryRequest, CategoryResponse } from '~/types/category'
import type { PageResponse } from '~/types/page'

/** Where the list is: nothing asked yet, loading, shown, or failed to load. */
export type CategoryListStatus = 'idle' | 'loading' | 'ready' | 'error'

/**
 * Product categories for the Category page (05-menu, Phase 1). Holds one page of the list and its filters.
 * Create, update and status changes reload the page, so the count and the menu order stay right.
 * Errors from create / update / changeStatus are thrown on to the page, which shows them on the form or dialog.
 */
export const useCategoryStore = defineStore('category', () => {
  const state = reactive({
    list: null as PageResponse<CategoryResponse> | null,
    listStatus: 'idle' as CategoryListStatus,
    /** 0-based page number of the list shown. */
    page: 0,
    pageSize: DEFAULT_PAGE_SIZE,
    filters: emptyCategoryFilters(),
    /** Categories whose status is being changed, so their buttons can show a spinner. */
    busyIds: [] as number[]
  })

  /**
   * Counts list requests. Typing in the search box can start a new request before the last one answers;
   * only the newest answer is shown, so an older, slower one never replaces it.
   */
  let latestListRequest = 0

  const categories = computed(() => state.list?.content ?? [])

  /** Loads one page of the list (0-based) with the current filters. Keeps the old list on screen while loading. */
  async function loadList(page: number = state.page) {
    const requestNumber = ++latestListRequest
    state.page = page
    state.listStatus = 'loading'
    try {
      const list = await useCategoryService().list(toCategoryListQuery(state.filters, page, state.pageSize))
      if (requestNumber !== latestListRequest) return
      // The last row of the last page was turned off: show the page before instead of an empty one.
      if (isPageOutOfRange(list)) return await loadList(getLastPageIndex(list))
      state.list = list
      state.listStatus = 'ready'
    } catch {
      if (requestNumber !== latestListRequest) return
      // The page shows "couldn't load" with Try again; the reason doesn't change what the person can do.
      state.listStatus = 'error'
    }
  }

  /** Shows another number of rows per page, starting at the first page. */
  async function changePageSize(size: number) {
    state.pageSize = size
    await loadList(0)
  }

  /** Applies new filters and shows their first page. */
  async function setFilters(filters: CategoryListFilters) {
    state.filters = { ...filters }
    await loadList(0)
  }

  async function create(body: CategoryRequest) {
    const created = await useCategoryService().create(body)
    await loadList()
    return created
  }

  async function update(id: number, body: CategoryRequest) {
    const updated = await useCategoryService().update(id, body)
    await loadList()
    return updated
  }

  /** Turns a category off (the app's "delete") or back on. */
  async function changeStatus(id: number, active: boolean) {
    state.busyIds.push(id)
    try {
      const changed = await useCategoryService().changeStatus(id, active)
      await loadList()
      return changed
    } finally {
      state.busyIds = state.busyIds.filter(busyId => busyId !== id)
    }
  }

  return { ...toRefs(state), categories, loadList, changePageSize, setFilters, create, update, changeStatus }
})
