import { defineStore } from 'pinia'
import type { AppLocale } from '~/composables/useAppLocale'
import { DEFAULT_PAGE_SIZE } from '~/constant/PaginationConstant'
import { useEmployeeService } from '~/service/employee'
import type { EmployeeLoadStatus } from '~/store/employee'
import type { EmployeeResponse } from '~/types/employee'
import type { EmployeeReportFilters, EmployeeReportSort } from '~/types/employeeReport'
import type { PageResponse } from '~/types/page'

/**
 * The Employee Report (docs/features/04-organisation/employee-report-api-requests.md): one page of employees, the
 * filters and the order. Separate from the employee store, so filters set here don't change the Employees page.
 */
export const useEmployeeReportStore = defineStore('employeeReport', () => {
  const state = reactive({
    list: null as PageResponse<EmployeeResponse> | null,
    listStatus: 'idle' as EmployeeLoadStatus,
    /** 0-based page number of the list shown. */
    page: 0,
    pageSize: DEFAULT_PAGE_SIZE,
    filters: defaultEmployeeReportFilters(),
    sort: { field: 'employeeCode', descending: false } as EmployeeReportSort,
    exporting: false
  })

  /** Counts list requests, so a slow old answer never replaces a newer one (like store/employee.ts). */
  let latestListRequest = 0

  const employees = computed(() => state.list?.content ?? [])

  /** Loads one page (0-based) with the current filters and order. Keeps the old list on screen while loading. */
  async function loadList(page: number = state.page) {
    const requestNumber = ++latestListRequest
    state.page = page
    state.listStatus = 'loading'
    try {
      const query = toEmployeeReportQuery(state.filters, state.sort)
      const list = await useEmployeeService().list({ ...query, page, size: state.pageSize })
      if (requestNumber !== latestListRequest) return
      // The last row of the last page was removed: show the page before instead of an empty one.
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
  async function setFilters(filters: EmployeeReportFilters) {
    state.filters = { ...filters }
    await loadList(0)
  }

  /** Applies a new order and shows its first page. */
  async function setSort(sort: EmployeeReportSort) {
    state.sort = sort
    await loadList(0)
  }

  /** The Excel file with every employee of the report, not only the page on screen. A failure is thrown to the page. */
  async function exportExcel(lang: AppLocale): Promise<Blob> {
    state.exporting = true
    try {
      return await useEmployeeService().exportExcel(toEmployeeReportQuery(state.filters, state.sort), lang)
    } finally {
      state.exporting = false
    }
  }

  return { ...toRefs(state), employees, loadList, changePageSize, setFilters, setSort, exportExcel }
})
