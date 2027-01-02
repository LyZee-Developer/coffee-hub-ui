import { defineStore } from 'pinia'
import { DEFAULT_PAGE_SIZE } from '~/constant/PaginationConstant'
import { EMPLOYEE_OPTIONS_SIZE } from '~/constant/UserAccountConstant'
import { useEmployeeService } from '~/service/employee'
import { useUserAccountService } from '~/service/userAccount'
import type { EmployeeLoadStatus } from '~/store/employee'
import type { EmployeeResponse } from '~/types/employee'
import type { PageResponse } from '~/types/page'
import type { CreateUserAccountRequest, EmployeeAccount } from '~/types/userAccount'

/**
 * Settings > User accounts: the logins of the active employees (user-account-api-requests.md).
 * Errors from create / resetPassword / changeStatus are thrown on to the component, which shows them.
 */
export const useUserAccountStore = defineStore('userAccount', () => {
  const state = reactive({
    /** One page of employees with a login; null until the first load. */
    list: null as PageResponse<EmployeeAccount> | null,
    listStatus: 'idle' as EmployeeLoadStatus,
    /** 0-based page number of the list shown. */
    page: 0,
    pageSize: DEFAULT_PAGE_SIZE,
    searchText: '',
    /** Active employees without a login, to pick from in the "Create account" form. */
    employeesWithoutLogin: [] as EmployeeResponse[],
    optionsStatus: 'idle' as EmployeeLoadStatus
  })

  /** Counts list requests, so a slow old answer never replaces a newer one while someone types in the search box. */
  let latestListRequest = 0

  /**
   * Loads one page (0-based). Keeps the old list on screen while loading.
   * The employee list has no login status, so each login on the page is asked for as well, all at once.
   */
  async function loadList(page: number = state.page) {
    const requestNumber = ++latestListRequest
    state.page = page
    state.listStatus = 'loading'
    try {
      const employees = await useEmployeeService().list({
        page,
        size: state.pageSize,
        q: state.searchText.trim() || undefined,
        active: true,
        hasLogin: true
      })
      if (requestNumber !== latestListRequest) return
      // The last row of the last page was removed: show the page before instead of an empty one.
      if (isPageOutOfRange(employees)) return await loadList(getLastPageIndex(employees))
      const accountService = useUserAccountService()
      const content = await Promise.all(employees.content.map(async employee => ({
        employee,
        account: await accountService.getOne(employee.id)
      })))
      if (requestNumber !== latestListRequest) return
      state.list = { ...employees, content }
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

  /** Searches and shows the first page of what was found. */
  async function search(searchText: string) {
    state.searchText = searchText
    await loadList(0)
  }

  /** Loads who can still get a login. The form calls it each time it opens, so new employees show up. */
  async function loadEmployeesWithoutLogin() {
    state.optionsStatus = 'loading'
    try {
      const employees = await useEmployeeService().list({
        page: 0,
        size: EMPLOYEE_OPTIONS_SIZE,
        active: true,
        hasLogin: false
      })
      state.employeesWithoutLogin = employees.content
      state.optionsStatus = 'ready'
    } catch {
      // The form shows a banner with Try again.
      state.optionsStatus = 'error'
    }
  }

  async function create(employeeId: number, body: CreateUserAccountRequest) {
    await useUserAccountService().create(employeeId, body)
    await loadList()
  }

  /** Sets a new password; the server also removes a lock, so the list is loaded again. */
  async function resetPassword(employeeId: number, newPassword: string) {
    await useUserAccountService().resetPassword(employeeId, newPassword)
    await loadList()
  }

  /** Switches a login off or back on. */
  async function changeStatus(employeeId: number, enabled: boolean) {
    await useUserAccountService().changeStatus(employeeId, enabled)
    await loadList()
  }

  return { ...toRefs(state), loadList, changePageSize, search, loadEmployeesWithoutLogin, create, resetPassword, changeStatus }
})
