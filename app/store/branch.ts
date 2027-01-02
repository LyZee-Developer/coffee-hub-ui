import { defineStore } from 'pinia'
import { DEFAULT_PAGE_SIZE } from '~/constant/PaginationConstant'
import { useBranchService } from '~/service/branch'
import type { BranchRequest, BranchResponse } from '~/types/branch'
import type { PageResponse } from '~/types/page'

/** Where the branch list is: nothing asked yet, loading, shown, or failed to load. */
export type BranchListStatus = 'idle' | 'loading' | 'ready' | 'error'

/**
 * Branches for the Branch settings page (Organisation management contract, Phase 2).
 * Holds one page of the list. Create, update and status changes reload the page, so counts and order stay right.
 * Errors from create / update / changeStatus are thrown on to the page, which shows them on the form or dialog.
 */
export const useBranchStore = defineStore('branch', () => {
  const state = reactive({
    list: null as PageResponse<BranchResponse> | null,
    listStatus: 'idle' as BranchListStatus,
    /** 0-based page number of the list shown. */
    page: 0,
    pageSize: DEFAULT_PAGE_SIZE,
    /** Branches whose status is being changed, so their buttons can show a spinner. */
    busyIds: [] as number[]
  })

  const branches = computed(() => state.list?.content ?? [])

  /** Loads one page of the list (0-based). Keeps the old list on screen while loading. */
  async function loadList(page: number = state.page) {
    state.page = page
    state.listStatus = 'loading'
    try {
      const list = await useBranchService().list({ page, size: state.pageSize })
      // The last row of the last page was removed: show the page before instead of an empty one.
      if (isPageOutOfRange(list)) return await loadList(getLastPageIndex(list))
      state.list = list
      state.listStatus = 'ready'
    } catch {
      // The page shows "couldn't load" with Try again; the reason doesn't change what the person can do.
      state.listStatus = 'error'
    }
  }

  /** Shows another number of rows per page, starting at the first page. */
  async function changePageSize(size: number) {
    state.pageSize = size
    await loadList(0)
  }

  async function create(body: BranchRequest) {
    const created = await useBranchService().create(body)
    await loadList()
    return created
  }

  async function update(id: number, body: BranchRequest) {
    const updated = await useBranchService().update(id, body)
    await loadList()
    return updated
  }

  /** Turns a branch off (the app's "delete") or back on. */
  async function changeStatus(id: number, active: boolean) {
    state.busyIds.push(id)
    try {
      const changed = await useBranchService().changeStatus(id, active)
      await loadList()
      return changed
    } finally {
      state.busyIds = state.busyIds.filter(busyId => busyId !== id)
    }
  }

  return { ...toRefs(state), branches, loadList, changePageSize, create, update, changeStatus }
})
