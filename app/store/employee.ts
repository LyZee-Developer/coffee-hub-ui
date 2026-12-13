import { defineStore } from 'pinia'
import type { CreateEmployeeRequest, EmployeeListQuery, EmployeeResponse, PageResponse, UpdateEmployeeRequest } from '~/types/employee'
import { useEmployeeService } from '~/service/employee'

export const useEmployeeStore = defineStore('employee', () => {
  // Constants
  /** Counts list requests so an older, slower response never overwrites a newer one. */
  let latestListRequest = 0

  const state = reactive(initialState())

  async function fetchList(query: EmployeeListQuery) {
    const requestNumber = ++latestListRequest
    state.isListLoading = true
    try {
      const result = await useEmployeeService().getEmployees(query)
      if (requestNumber !== latestListRequest) return
      state.list = result
      state.listError = null
    } catch (error) {
      if (requestNumber !== latestListRequest) return
      state.listError = error
    } finally {
      if (requestNumber === latestListRequest) state.isListLoading = false
    }
  }

  function createEmployee(request: CreateEmployeeRequest) {
    return useEmployeeService().createEmployee(request)
  }

  async function updateEmployee(id: number, request: UpdateEmployeeRequest) {
    const updated = await useEmployeeService().updateEmployee(id, request)
    replaceInList(updated)
    return updated
  }

  function deactivateEmployee(id: number) {
    return runRowAction(id, () => useEmployeeService().deactivateEmployee(id))
  }

  function reactivateEmployee(id: number) {
    return runRowAction(id, () => useEmployeeService().reactivateEmployee(id))
  }

  function disableLogin(id: number) {
    return runRowAction(id, () => useEmployeeService().disableLogin(id))
  }

  function enableLogin(id: number) {
    return runRowAction(id, () => useEmployeeService().enableLogin(id))
  }

  function resetPassword(id: number, temporaryPassword: string) {
    return runRowAction(id, () => useEmployeeService().resetPassword(id, temporaryPassword))
  }

  function unlockAccount(id: number) {
    return runRowAction(id, () => useEmployeeService().unlockAccount(id))
  }

  function clear() {
    latestListRequest++
    Object.assign(state, initialState())
  }

  async function runRowAction(id: number, request: () => Promise<EmployeeResponse>) {
    state.busyIds = [...state.busyIds, id]
    try {
      const updated = await request()
      replaceInList(updated)
      return updated
    } finally {
      state.busyIds = state.busyIds.filter(busyId => busyId !== id)
    }
  }

  /** The empty state: used at the start and by `clear`. */
  function initialState() {
    return {
      list: null as PageResponse<EmployeeResponse> | null,
      isListLoading: false,
      listError: null as unknown,
      busyIds: [] as number[]
    }
  }

  function replaceInList(updated: EmployeeResponse) {
    if (!state.list) return
    state.list = {
      ...state.list,
      content: state.list.content.map(employee => (employee.id === updated.id ? updated : employee))
    }
  }

  return {
    ...toRefs(state),
    fetchList,
    createEmployee,
    updateEmployee,
    deactivateEmployee,
    reactivateEmployee,
    disableLogin,
    enableLogin,
    resetPassword,
    unlockAccount,
    clear
  }
})
