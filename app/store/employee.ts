import { defineStore } from 'pinia'
import { BRANCH_OPTIONS_SIZE, EMPLOYEE_FILE_TYPE } from '~/constant/EmployeeConstant'
import { DEFAULT_PAGE_SIZE } from '~/constant/PaginationConstant'
import { useBranchService } from '~/service/branch'
import { useEmployeeService } from '~/service/employee'
import { useFileService } from '~/service/file'
import { useRoleService } from '~/service/role'
import { useAuthStore } from '~/store/auth'
import type { RoleSummary } from '~/types/auth'
import type { BranchSummary } from '~/types/branch'
import type { EmployeeListFilters, EmployeeRequest, EmployeeResponse } from '~/types/employee'
import type { ImageSummary } from '~/types/file'
import type { PageResponse } from '~/types/page'

/** Where a list is: nothing asked yet, loading, shown, or failed to load. */
export type EmployeeLoadStatus = 'idle' | 'loading' | 'ready' | 'error'

/** The smallest sort order, so the photo is the employee's first image. */
const PHOTO_SORT_ORDER = 0

/**
 * Employees for the Employees page (Organisation management contract, Phase 4).
 * Holds one page of the list, its filters, and the role and branch choices for the form and filters.
 * Create, update and status changes reload the page, so order and filters stay right.
 * Errors from create / update / changeStatus are thrown on to the page, which shows them on the form or dialog.
 */
export const useEmployeeStore = defineStore('employee', () => {
  const state = reactive({
    list: null as PageResponse<EmployeeResponse> | null,
    listStatus: 'idle' as EmployeeLoadStatus,
    /** 0-based page number of the list shown. */
    page: 0,
    pageSize: DEFAULT_PAGE_SIZE,
    filters: emptyEmployeeFilters(),
    /** Employees whose status is being changed, so their buttons can show a spinner. */
    busyIds: [] as number[],
    /** Active roles for the role picker and filter. */
    roleOptions: [] as RoleSummary[],
    /** Active branches for the branch picker and filter. */
    branchOptions: [] as BranchSummary[],
    optionsStatus: 'idle' as EmployeeLoadStatus
  })

  /**
   * Counts list requests. Typing in the search box can start a new request before the last one answers;
   * only the newest answer is shown, so an older, slower one never replaces it.
   */
  let latestListRequest = 0

  const employees = computed(() => state.list?.content ?? [])

  /** Loads one page of the list (0-based) with the current filters. Keeps the old list on screen while loading. */
  async function loadList(page: number = state.page) {
    const requestNumber = ++latestListRequest
    state.page = page
    state.listStatus = 'loading'
    try {
      const query = toEmployeeListQuery(state.filters, page, state.pageSize)
      const list = await useEmployeeService().list(query)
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
  async function setFilters(filters: EmployeeListFilters) {
    state.filters = { ...filters }
    await loadList(0)
  }

  /**
   * Loads the active roles and branches (both together, so the form opens complete). The page calls it each time
   * it opens, so a branch created on the Branch page shows up here without a full reload.
   */
  async function loadOptions() {
    if (state.optionsStatus === 'loading') return
    state.optionsStatus = 'loading'
    try {
      const [roles, branchPage] = await Promise.all([
        useRoleService().options(),
        useBranchService().list({ page: 0, size: BRANCH_OPTIONS_SIZE, active: true })
      ])
      state.roleOptions = roles
      state.branchOptions = branchPage.content.map(branch => ({
        id: branch.id,
        code: branch.code,
        name: branch.name,
        nameEn: branch.nameEn
      }))
      state.optionsStatus = 'ready'
    } catch {
      // The form shows a banner with Try again; the filters just stay without choices.
      state.optionsStatus = 'error'
    }
  }

  async function create(body: EmployeeRequest) {
    const created = await useEmployeeService().create(body)
    await loadList()
    return created
  }

  async function update(id: number, body: EmployeeRequest) {
    const updated = await useEmployeeService().update(id, body)
    await loadList()
    return updated
  }

  /** Replaces the employee's photo with this file, or removes it when `photo` is null. */
  async function changePhoto(employee: EmployeeResponse, photo: File | null) {
    const fileService = useFileService()
    const [oldPhoto, ...otherImages] = employee.images
    try {
      // Upload first: if that fails, the old photo is still there.
      if (photo) {
        await fileService.upload({ file: photo, type: EMPLOYEE_FILE_TYPE, objectId: employee.id, sortOrder: PHOTO_SORT_ORDER })
      }
      if (oldPhoto) await fileService.remove(oldPhoto.id)
      if (photo && otherImages.length > 0) await moveBehindPhoto(employee.id, otherImages)
    } finally {
      // Also after a failure: a part may be done already.
      await loadList()
      // Your own photo is in the top bar too.
      const auth = useAuthStore()
      if (auth.session?.employee.id === employee.id) await auth.reloadPhoto()
    }
  }

  /**
   * The first image is the photo, and with the same sort order the oldest comes first. So older images that share
   * the photo's sort order move one place back, or one of them would be shown instead of the new photo.
   */
  async function moveBehindPhoto(employeeId: number, images: ImageSummary[]) {
    const fileService = useFileService()
    const imageIds = images.map(image => image.id)
    const files = await fileService.list(EMPLOYEE_FILE_TYPE, employeeId)
    const filesToMove = files.filter(file => imageIds.includes(file.id) && file.sortOrder === PHOTO_SORT_ORDER)
    for (const file of filesToMove) {
      await fileService.update(file.id, { description: file.description, sortOrder: PHOTO_SORT_ORDER + 1 })
    }
  }

  /** Turns an employee off (the app's "delete") or back on. */
  async function changeStatus(id: number, active: boolean) {
    state.busyIds.push(id)
    try {
      const changed = await useEmployeeService().changeStatus(id, active)
      await loadList()
      return changed
    } finally {
      state.busyIds = state.busyIds.filter(busyId => busyId !== id)
    }
  }

  return { ...toRefs(state), employees, loadList, changePageSize, setFilters, loadOptions, create, update, changePhoto, changeStatus }
})
