<!--
  /employees: the owner's staff list (Feature 2). Owner only (route guard in middleware/auth.global.ts).
  Find, add, edit, and manage access: reset password, unlock, disable/enable login, deactivate/reactivate.
  Data path: this page -> store/employee -> service/employee -> API. The filters live in the URL.
  Shown inside the `default` layout (header + sidebar), which supplies the canvas, padding and the way home.
  Spec: docs/features/02-employee-management/ui-spec.md sections 4.1-4.5, 5, 8. Contract: api-contract.md 3.
-->
<template>
  <div>
    <main class="mx-auto w-full max-w-[1280px]">
      <!-- Header: title, count, the one primary action -->
      <div class="flex min-h-16 items-center gap-2">
        <h1
          ref="heading"
          tabindex="-1"
          class="text-lg font-medium text-highlighted focus:outline-none"
        >
          {{ t('employees.page.title') }}
        </h1>
        <span
          v-if="showCount"
          class="inline-flex min-h-6 min-w-6 items-center justify-center rounded-md bg-accented px-1.5 text-caption font-medium text-default tabular-nums"
        >{{ employeeStore.list?.totalElements }}</span>

        <UButton
          v-if="!isForbidden"
          type="button"
          color="primary"
          icon="i-lucide-user-plus"
          :aria-label="t('employees.page.addEmployee')"
          class="ml-auto max-sm:h-9"
          @click="onAdd"
        >
          <span class="sm:hidden">{{ t('employees.page.addShort') }}</span>
          <span class="hidden sm:inline">{{ t('employees.page.addEmployee') }}</span>
        </UButton>
      </div>

      <EmployeeToolbar
        v-if="!isForbidden"
        class="mt-4"
        :search="searchText"
        :role="filters.role"
        :shop-id="filters.shopId"
        :status="filters.status"
        :sort="filters.sort"
        :shops="shops"
        :active-filter-count="activeFilterCount"
        @update:search="onSearchUpdate"
        @update:role="role => updateFilters({ role })"
        @update:shop-id="shopId => updateFilters({ shopId })"
        @update:status="status => updateFilters({ status })"
        @update:sort="sort => updateFilters({ sort })"
        @clear="onClearFilterSelects"
      />

      <EmployeeList
        class="mt-4"
        :employees="employees"
        :status="listStatus"
        :empty-kind="emptyKind"
        :current-employee-id="currentEmployeeId"
        :busy-ids="employeeStore.busyIds"
        :page="employeeStore.list?.page ?? filters.page"
        :size="pageSize"
        :total-elements="employeeStore.list?.totalElements ?? 0"
        :total-pages="employeeStore.list?.totalPages ?? 0"
        @edit="onEdit"
        @action="onListAction"
        @update:page="page => updateFilters({ page })"
        @retry="loadList"
        @add="onAdd"
        @clear-filters="onClearSearchAndFilters"
      />
    </main>

    <EmployeeFormSlideover
      :open="formOpen"
      :mode="formMode"
      :employee="editingEmployee"
      :is-self="isEditingSelf"
      :shops="shops"
      :status="formStatus"
      :errors="formErrors"
      :banner="formBanner"
      @update:open="onFormOpenChange"
      @submit="onFormSubmit"
      @add-another="onAddAnother"
    />

    <ResetPasswordModal
      :open="resetOpen"
      :employee-name="resetTarget?.fullName ?? ''"
      :status="resetStatus"
      :error="resetError"
      :banner-error="resetBanner"
      @update:open="onResetOpenChange"
      @submit="onResetSubmit"
    />

    <ConfirmActionModal
      :open="confirmOpen"
      :title="confirmCopy.title"
      :description="confirmCopy.description"
      :confirm-label="confirmCopy.confirmLabel"
      :loading-label="confirmCopy.loadingLabel"
      :loading="confirmLoading"
      :error="confirmError"
      @update:open="onConfirmOpenChange"
      @confirm="onConfirm"
    />
  </div>
</template>

<script setup lang="ts">
// Imports
import ConfirmActionModal from '~/components/common/ConfirmActionModal.vue'
import EmployeeFormSlideover from '~/components/employees/EmployeeFormSlideover.vue'
import EmployeeList from '~/components/employees/EmployeeList.vue'
import EmployeeToolbar from '~/components/employees/EmployeeToolbar.vue'
import ResetPasswordModal from '~/components/employees/ResetPasswordModal.vue'
import { useAuthStore } from '~/store/auth'
import { useEmployeeStore } from '~/store/employee'
import type { EmployeeFormErrors, EmployeeFormMode, EmployeeFormStatus, EmployeeFormSubmit } from '~/components/employees/EmployeeFormSlideover.vue'
import type { EmployeeActionEvent, EmployeeListEmptyKind, EmployeeListStatus } from '~/components/employees/EmployeeList.vue'
import type { ResetPasswordStatus } from '~/components/employees/ResetPasswordModal.vue'
import type { EmployeeResponse } from '~/types/employee'
import type { EmployeeListFilters } from '~/utils/EmployeeListFiltersUtils'

// Constants
/** Actions that need a "Are you sure?" dialog first (ui-spec 4.4). */
type ConfirmedAction = 'disable-login' | 'deactivate'
/** Actions that run at once from the row menu (ui-spec 4.4). */
type ImmediateAction = 'unlock' | 'enable-login' | 'reactivate'

interface ConfirmCopy {
  title: string
  description: string
  confirmLabel: string
  loadingLabel: string
}

const { t } = useI18n()

useHead({ title: () => t('employees.page.documentTitle') })

const auth = useAuthStore()
const employeeStore = useEmployeeStore()
const route = useRoute()
const toast = useToast()
const heading = useTemplateRef('heading')

const PAGE_PATH = '/employees'
const SEARCH_DEBOUNCE_MS = 300
// Design system 8.12: success toasts 4s, error toasts 6s.
const SUCCESS_TOAST_MS = 4000
const ERROR_TOAST_MS = 6000

/** Toast text per immediate action (ui-spec 8). */
const IMMEDIATE_ACTION_COPY: Record<ImmediateAction, { done: string, failed: string }> = {
  'unlock': { done: 'employees.toast.unlocked', failed: 'employees.toast.unlockFailed' },
  'enable-login': { done: 'employees.toast.loginEnabled', failed: 'employees.toast.enableLoginFailed' },
  'reactivate': { done: 'employees.toast.reactivated', failed: 'employees.toast.reactivateFailed' }
}

let searchTimer: ReturnType<typeof setTimeout> | undefined

// Hooks
onBeforeUnmount(() => {
  clearTimeout(searchTimer)
  employeeStore.clear()
})

// Refs
/** What is typed in the search box; it reaches the URL 300ms after the last key press. */
const searchText = ref('')
/** Set when any call answers ACCESS_DENIED (the role changed while the page was open). */
const accessDenied = ref(false)

const formOpen = ref(false)
const formMode = ref<EmployeeFormMode>('add')
const editingEmployee = ref<EmployeeResponse | null>(null)
const formStatus = ref<EmployeeFormStatus>('idle')
const formErrors = ref<EmployeeFormErrors>({})
const formBanner = ref<string | null>(null)

const resetOpen = ref(false)
const resetTarget = ref<EmployeeResponse | null>(null)
const resetStatus = ref<ResetPasswordStatus>('idle')
const resetError = ref<string | undefined>(undefined)
const resetBanner = ref<string | undefined>(undefined)

const confirmOpen = ref(false)
const confirmAction = ref<ConfirmedAction>('deactivate')
const confirmTarget = ref<EmployeeResponse | null>(null)
const confirmLoading = ref(false)
const confirmError = ref<string | undefined>(undefined)

// Computed
const currentEmployeeId = computed(() => auth.session?.employee.id ?? 0)
/** The business's open shops; for the owner the session lists them all. */
const shops = computed(() => auth.session?.shops ?? [])

const filters = computed(() => readEmployeeFilters(route.query))
const apiQuery = computed(() => toEmployeeApiQuery(filters.value))
/** Same text means the same request, so reordered URL params don't refetch. */
const apiQueryKey = computed(() => JSON.stringify(apiQuery.value))
const activeFilterCount = computed(() => countActiveEmployeeFilters(filters.value))

const employees = computed(() => employeeStore.list?.content ?? [])
const pageSize = computed(() => employeeStore.list?.size ?? EMPLOYEE_PAGE_SIZE)

const isForbidden = computed(() =>
  accessDenied.value || toProblem(employeeStore.listError)?.code === 'ACCESS_DENIED'
)

const listStatus = computed<EmployeeListStatus>(() => {
  if (isForbidden.value) return 'forbidden'
  // No rows yet: skeleton while loading, the error block once the first load failed.
  if (!employeeStore.list) {
    const firstLoadFailed = employeeStore.listError !== null && !employeeStore.isListLoading
    return firstLoadFailed ? 'error' : 'loading'
  }
  // Rows already shown stay visible during a refetch, and after a failed one (a toast tells the owner).
  return employeeStore.isListLoading ? 'refreshing' : 'ready'
})

/** The count chip is hidden while the list can't be shown (ui-spec 5). */
const showCount = computed(() => listStatus.value === 'ready' || listStatus.value === 'refreshing')

const emptyKind = computed<EmployeeListEmptyKind | null>(() => {
  const list = employeeStore.list
  if (!list) return null
  if (isEmployeeListNarrowed(filters.value)) return list.totalElements === 0 ? 'no-match' : null
  const onlyOwnerExists = list.totalElements === 1 && list.content[0]?.id === currentEmployeeId.value
  return onlyOwnerExists ? 'only-owner' : null
})

const isEditingSelf = computed(() => editingEmployee.value?.id === currentEmployeeId.value)

const confirmCopy = computed<ConfirmCopy>(() => {
  const name = confirmTarget.value?.fullName ?? ''
  if (confirmAction.value === 'disable-login') {
    return {
      title: t('employees.confirm.disableLogin.title', { name }),
      description: t('employees.confirm.disableLogin.description', { name }),
      confirmLabel: t('employees.confirm.disableLogin.confirm'),
      loadingLabel: t('employees.confirm.disableLogin.loading')
    }
  }
  return {
    title: t('employees.confirm.deactivate.title', { name }),
    description: t('employees.confirm.deactivate.description', { name }),
    confirmLabel: t('employees.confirm.deactivate.confirm'),
    loadingLabel: t('employees.confirm.deactivate.loading')
  }
})

// Watchers
// Every change of the filters in the URL (controls, pager, Back button, refresh) loads the list.
watch(apiQueryKey, () => {
  if (route.path === PAGE_PATH) void loadList()
}, { immediate: true })

// Keep the search box in step when the URL changes from outside (Back button, "Clear filters").
watch(() => filters.value.search, (search) => {
  if (searchText.value.trim() !== search) searchText.value = search
}, { immediate: true })

// A refetch failed while rows are shown: keep the rows, tell the owner with a toast (ui-spec 5).
watch(() => employeeStore.listError, (error) => {
  if (!error || !employeeStore.list || isForbidden.value) return
  showErrorToast(t(EMPLOYEE_MESSAGES.listUpdateFailed))
})

// A page past the end (the list got shorter, or an old link) jumps to the last page that has rows.
watch(() => employeeStore.list, (list) => {
  if (!list || list.content.length > 0 || list.page === 0) return
  updateFilters({ page: Math.max(list.totalPages - 1, 0) })
})

// Functions
function onSearchUpdate(value: string) {
  searchText.value = value
  clearTimeout(searchTimer)
  // Clearing (x button or Escape) applies at once; typing waits for a pause (ui-spec 8).
  if (!value) {
    updateFilters({ search: '' })
    return
  }
  searchTimer = setTimeout(() => updateFilters({ search: value }), SEARCH_DEBOUNCE_MS)
}

/** Toolbar "Clear all": role, shop and status go back to "All"; the search stays. */
function onClearFilterSelects() {
  updateFilters({ role: 'ALL', shopId: null, status: 'ALL' })
}

/** "Clear filters" on the no-match block: the search is cleared too (ui-spec 5). */
function onClearSearchAndFilters() {
  clearTimeout(searchTimer)
  searchText.value = ''
  updateFilters({ search: '', role: 'ALL', shopId: null, status: 'ALL' })
}

function onAdd() {
  formMode.value = 'add'
  editingEmployee.value = null
  openForm()
}

function onEdit(id: number) {
  const employee = findEmployee(id)
  if (!employee) return
  formMode.value = 'edit'
  editingEmployee.value = employee
  openForm()
}

function onFormOpenChange(open: boolean) {
  // The form can't be closed while it is saving (ui-spec 4.2).
  if (!open && formStatus.value === 'submitting') return
  formOpen.value = open
  if (!open) resetFormFeedback()
}

async function onFormSubmit(payload: EmployeeFormSubmit) {
  formStatus.value = 'submitting'
  formErrors.value = {}
  formBanner.value = null
  try {
    if (payload.mode === 'add') {
      await employeeStore.createEmployee(payload.request)
      // The slide-over now shows the temporary password once; the list behind already has the new row.
      formStatus.value = 'created'
      void loadList()
      return
    }
    await employeeStore.updateEmployee(payload.id, payload.request)
    formStatus.value = 'idle'
    formOpen.value = false
    showSuccessToast(t(EMPLOYEE_MESSAGES.changesSaved))
  } catch (error) {
    formStatus.value = 'idle'
    showFormError(error)
  }
}

function onAddAnother() {
  resetFormFeedback()
}

function onListAction(event: EmployeeActionEvent) {
  const employee = findEmployee(event.id)
  if (!employee) return
  const { action } = event

  if (action === 'reset-password') openResetPassword(employee)
  else if (action === 'disable-login' || action === 'deactivate') openConfirm(employee, action)
  else void runImmediateAction(employee, action)
}

function onResetOpenChange(open: boolean) {
  if (!open && resetStatus.value === 'submitting') return
  resetOpen.value = open
  if (!open) resetStatus.value = 'idle'
}

async function onResetSubmit(temporaryPassword: string) {
  const employee = resetTarget.value
  if (!employee) return
  resetStatus.value = 'submitting'
  resetError.value = undefined
  resetBanner.value = undefined
  try {
    await employeeStore.resetPassword(employee.id, temporaryPassword)
    // The dialog now shows the password once; no toast (ui-spec 4.3).
    resetStatus.value = 'done'
  } catch (error) {
    resetStatus.value = 'idle'
    if (handleFinalActionError(error)) {
      resetOpen.value = false
      return
    }
    const fieldError = toProblem(error)?.errors?.find(item => item.field === 'temporaryPassword')
    if (fieldError) resetError.value = fieldError.message
    else resetBanner.value = t(EMPLOYEE_MESSAGES.actionFailed)
  }
}

function onConfirmOpenChange(open: boolean) {
  if (!open && confirmLoading.value) return
  confirmOpen.value = open
  if (!open) confirmError.value = undefined
}

async function onConfirm() {
  const employee = confirmTarget.value
  if (!employee) return
  confirmLoading.value = true
  confirmError.value = undefined
  try {
    await runConfirmedAction(employee, confirmAction.value)
    confirmOpen.value = false
  } catch (error) {
    if (handleFinalActionError(error)) confirmOpen.value = false
    else confirmError.value = t(EMPLOYEE_MESSAGES.actionFailed)
  } finally {
    confirmLoading.value = false
  }
}

/** Loads the list for the filters in the URL. Failures end up in `employeeStore.listError`. */
function loadList() {
  return employeeStore.fetchList(apiQuery.value)
}

/** Writes changed filters to the URL; the watcher on the URL loads the list. Any change but paging goes back to page 1. */
function updateFilters(changes: Partial<EmployeeListFilters>) {
  const page = changes.page ?? 0
  const next: EmployeeListFilters = { ...filters.value, ...changes, page }
  // replace: typing in search shouldn't fill the browser history with one entry per word.
  return navigateTo({ path: PAGE_PATH, query: toEmployeeRouteQuery(next) }, { replace: true })
}

function findEmployee(id: number): EmployeeResponse | undefined {
  return employees.value.find(employee => employee.id === id)
}

function openForm() {
  resetFormFeedback()
  formOpen.value = true
}

function resetFormFeedback() {
  formStatus.value = 'idle'
  formErrors.value = {}
  formBanner.value = null
}

function showFormError(error: unknown) {
  // The record is gone, or it may not be changed: retrying can't help, so the form closes.
  const code = toProblem(error)?.code
  if (code === 'NOT_FOUND' || code === 'SELF_CHANGE_NOT_ALLOWED') {
    formOpen.value = false
    handleFinalActionError(error)
    return
  }
  const { errors, banner } = toEmployeeFormProblem(toProblem(error), t)
  formErrors.value = errors
  formBanner.value = banner
}

function openResetPassword(employee: EmployeeResponse) {
  resetTarget.value = employee
  resetStatus.value = 'idle'
  resetError.value = undefined
  resetBanner.value = undefined
  resetOpen.value = true
}

function openConfirm(employee: EmployeeResponse, action: ConfirmedAction) {
  confirmTarget.value = employee
  confirmAction.value = action
  confirmError.value = undefined
  confirmOpen.value = true
}

/** Disable login or deactivate, then a toast. Throws the FetchError on failure. */
async function runConfirmedAction(employee: EmployeeResponse, action: ConfirmedAction) {
  const name = employee.fullName
  if (action === 'disable-login') {
    await employeeStore.disableLogin(employee.id)
    showSuccessToast(t('employees.toast.loginDisabled', { name }))
    return
  }
  await employeeStore.deactivateEmployee(employee.id)
  showSuccessToast(t('employees.toast.deactivated', { name }))
}

/** Unlock, enable login or reactivate: no dialog, the row shows busy, then a toast (ui-spec 4.4). */
async function runImmediateAction(employee: EmployeeResponse, action: ImmediateAction) {
  const copy = IMMEDIATE_ACTION_COPY[action]
  try {
    if (action === 'unlock') await employeeStore.unlockAccount(employee.id)
    else if (action === 'enable-login') await employeeStore.enableLogin(employee.id)
    else await employeeStore.reactivateEmployee(employee.id)
    showSuccessToast(t(copy.done, { name: employee.fullName }))
  } catch (error) {
    if (!handleFinalActionError(error)) showErrorToast(t(copy.failed, { name: employee.fullName }))
  }
}

/**
 * Answers that no retry can fix, the same for every action (ui-spec 5). Returns true when handled,
 * so the caller closes its dialog; false means "show your own error".
 */
function handleFinalActionError(error: unknown): boolean {
  const code = toProblem(error)?.code
  if (code === 'NOT_FOUND') {
    showErrorToast(t(EMPLOYEE_MESSAGES.notFound))
    void loadList()
    return true
  }
  if (code === 'SELF_CHANGE_NOT_ALLOWED') {
    // The menu never offers this; it can only happen if the data changed under us.
    showErrorToast(t(EMPLOYEE_MESSAGES.selfChange))
    return true
  }
  if (code === 'ACCESS_DENIED') {
    accessDenied.value = true
    // The toolbar and buttons disappear; give keyboard users a sensible place to continue.
    void nextTick(() => heading.value?.focus())
    return true
  }
  return false
}

function showSuccessToast(title: string) {
  toast.add({ title, color: 'success', icon: 'i-lucide-circle-check', duration: SUCCESS_TOAST_MS })
}

function showErrorToast(title: string) {
  toast.add({ title, color: 'error', icon: 'i-lucide-circle-alert', duration: ERROR_TOAST_MS })
}
</script>
