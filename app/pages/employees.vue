<!--
  /employees (HR > Employees): the café's employees (Organisation management contract, Phase 4).
  Same pattern as the Branch page: list as a table or as cards, create, view, edit, "delete" (turn off) and
  restore (turn back on). Rows are never removed. Search and filters by role, branch and status.
  View shows the employee in a pop-up (EmployeeDetailModal).
  Every update or delete asks first with the shared ConfirmModal (owner's choice 2026-12-21); create does not.
  Data path: this page -> store/employee -> service/employee (+ role, branch for the pickers) -> API.
  OWNER only in the contract; role checks are paused (owner's choice 2026-12-23), so every role may open it for now.
-->
<template>
  <main class="mx-auto flex w-full max-w-[1280px] flex-col gap-6 py-2 sm:py-6">
    <div>
      <UButton
        to="/hr"
        color="neutral"
        variant="ghost"
        icon="i-lucide-arrow-left"
        :label="t('hr.backToHr')"
        class="-ms-2.5"
      />

      <div class="mt-2 flex flex-wrap items-center gap-3">
        <div class="min-w-0 flex-1">
          <h1 class="flex items-center gap-2 text-2xl font-medium text-highlighted">
            {{ t('employees.page.title') }}
            <span
              v-if="employeeStore.list"
              class="inline-flex min-h-6 min-w-6 items-center justify-center rounded-md bg-accented px-1.5 text-caption font-medium text-default tabular-nums"
            >{{ employeeStore.list.totalElements }}</span>
          </h1>
          <p class="mt-1 text-sm text-muted">
            {{ t('employees.page.subtitle') }}
          </p>
        </div>

        <UFieldGroup :aria-label="t('employees.page.viewAria')">
          <UTooltip :text="t('employees.page.viewTable')">
            <UButton
              type="button"
              color="neutral"
              :variant="viewMode === 'table' ? 'solid' : 'outline'"
              icon="i-lucide-table"
              :aria-label="t('employees.page.viewTable')"
              :aria-pressed="viewMode === 'table'"
              @click="viewMode = 'table'"
            />
          </UTooltip>
          <UTooltip :text="t('employees.page.viewCards')">
            <UButton
              type="button"
              color="neutral"
              :variant="viewMode === 'cards' ? 'solid' : 'outline'"
              icon="i-lucide-layout-grid"
              :aria-label="t('employees.page.viewCards')"
              :aria-pressed="viewMode === 'cards'"
              @click="viewMode = 'cards'"
            />
          </UTooltip>
        </UFieldGroup>

        <UButton
          v-if="canCreate"
          type="button"
          color="primary"
          icon="i-lucide-plus"
          :label="t('employees.page.create')"
          @click="onCreate"
        />
      </div>
    </div>

    <!-- Search and filters -->
    <div
      role="search"
      class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]"
    >
      <UInput
        v-model="filters.q"
        icon="i-lucide-search"
        type="search"
        :placeholder="t('employees.filters.searchPlaceholder')"
        :aria-label="t('employees.filters.search')"
        class="w-full"
      />
      <USelectMenu
        v-model="filters.roleId"
        :items="roleFilterItems"
        value-key="id"
        :search-input="false"
        clear
        :placeholder="t('employees.filters.allRoles')"
        :aria-label="t('employees.filters.role')"
        class="w-full"
      />
      <USelectMenu
        v-model="filters.branchId"
        :items="branchFilterItems"
        value-key="id"
        clear
        :placeholder="t('employees.filters.allBranches')"
        :aria-label="t('employees.filters.branch')"
        class="w-full"
      />
      <USelect
        v-model="filters.status"
        :items="statusFilterItems"
        :aria-label="t('employees.filters.status')"
        class="w-full"
      />
    </div>

    <!-- First load: skeleton in the shape of the list (design system 9) -->
    <div
      v-if="isFirstLoad"
      class="flex flex-col gap-2 rounded-xl bg-default p-4 ring ring-default"
    >
      <USkeleton
        v-for="row in SKELETON_ROWS"
        :key="row"
        class="h-11 w-full"
      />
    </div>

    <UEmpty
      v-else-if="employeeStore.listStatus === 'error'"
      icon="i-lucide-circle-alert"
      :title="t('employees.page.loadFailedTitle')"
      :description="t('employees.page.loadFailedText')"
      :actions="[{ label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: () => employeeStore.loadList() }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <UEmpty
      v-else-if="employeeStore.employees.length === 0 && hasEmployeeFilters(employeeStore.filters)"
      icon="i-lucide-search-x"
      :title="t('employees.page.noMatchTitle')"
      :description="t('employees.page.noMatchText')"
      :actions="[{ label: t('employees.filters.clear'), color: 'neutral', variant: 'soft', icon: 'i-lucide-x', onClick: onClearFilters }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <UEmpty
      v-else-if="employeeStore.employees.length === 0"
      icon="i-lucide-users"
      :title="t('employees.page.emptyTitle')"
      :description="canCreate ? t('employees.page.emptyText') : undefined"
      :actions="canCreate ? [{ label: t('employees.page.create'), color: 'primary', icon: 'i-lucide-plus', onClick: onCreate }] : []"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <template v-else>
      <EmployeeTable
        v-if="viewMode === 'table'"
        :employees="employeeStore.employees"
        :busy-ids="employeeStore.busyIds"
        @view="onView"
        @edit="onEdit"
        @delete="onDelete"
        @restore="onRestore"
        @change-status="onChangeStatus"
      />
      <EmployeeCardGrid
        v-else
        :employees="employeeStore.employees"
        :busy-ids="employeeStore.busyIds"
        @view="onView"
        @edit="onEdit"
        @delete="onDelete"
        @restore="onRestore"
        @change-status="onChangeStatus"
      />

      <TablePagination
        v-if="employeeStore.list"
        :page="employeeStore.list"
        @change-page="employeeStore.loadList"
        @change-size="employeeStore.changePageSize"
      />
    </template>

    <EmployeeDetailModal
      v-model:open="detailOpen"
      :employee="viewingEmployee"
    />

    <EmployeeFormModal
      v-model:open="formOpen"
      :mode="formMode"
      :employee="editingEmployee"
      :role-options="employeeStore.roleOptions"
      :branch-options="employeeStore.branchOptions"
      :options-status="employeeStore.optionsStatus"
      :saving="formSaving"
      :server-errors="formFieldErrors"
      :banner="formBanner"
      @submit="onFormSubmit"
      @retry-options="employeeStore.loadOptions()"
    />

    <ConfirmModal
      v-model:open="confirmOpen"
      :status="confirmCopy.status"
      :title="confirmCopy.title"
      :description="confirmCopy.description"
      :confirm-label="confirmCopy.confirmLabel"
      :loading="confirmLoading"
      :error="confirmError"
      @confirm="onConfirm"
    />
  </main>
</template>

<script setup lang="ts">
// Imports
import ConfirmModal from '~/components/common/ConfirmModal.vue'
import TablePagination from '~/components/common/TablePagination.vue'
import EmployeeCardGrid from '~/components/employee/EmployeeCardGrid.vue'
import EmployeeDetailModal from '~/components/employee/EmployeeDetailModal.vue'
import EmployeeFormModal from '~/components/employee/EmployeeFormModal.vue'
import EmployeeTable from '~/components/employee/EmployeeTable.vue'
import type { EmployeeFieldError, EmployeeFormMode } from '~/components/employee/EmployeeFormModal.vue'
import type { ConfirmStatus } from '~/constant/ConfirmConstant'
import { EMPLOYEE_SEARCH_DELAY_MS } from '~/constant/EmployeeConstant'
import type { EmployeeViewMode } from '~/constant/EmployeeConstant'
import { EMPLOYEE_ACTION_PERMISSIONS } from '~/constant/PermissionConstant'
import { useAuthStore } from '~/store/auth'
import { useEmployeeStore } from '~/store/employee'
import type { EmployeeListFilters, EmployeeRequest, EmployeeResponse } from '~/types/employee'
import type { PhotoChange } from '~/types/file'

// Constants
/** What the confirm dialog is asking about. */
type ConfirmAction = 'save' | 'delete' | 'restore' | 'turnOff' | 'turnOn'

const { t, locale } = useI18n()
const toast = useToast()
const auth = useAuthStore()
const employeeStore = useEmployeeStore()

useHead({ title: () => t('pageTitle', { page: t('employees.page.title') }) })

const SKELETON_ROWS = 6
// Design system 8.12: success toasts show for 4s.
const SUCCESS_TOAST_MS = 4000
// Longer than a success: it says what to do next.
const PHOTO_FAILED_TOAST_MS = 8000

/** Timer of the search delay (EMPLOYEE_SEARCH_DELAY_MS). Not reactive: nothing on screen depends on it. */
let filterTimer: ReturnType<typeof setTimeout> | undefined

// Hooks
onMounted(() => {
  void employeeStore.loadList(0)
  // Roles and branches for the filters and the form.
  void employeeStore.loadOptions()
})

onBeforeUnmount(() => {
  clearTimeout(filterTimer)
})

// Refs
const viewMode = ref<EmployeeViewMode>('table')
/** What the filter inputs show; sent to the store a moment after the last change. */
const filters = reactive<EmployeeListFilters>({ ...employeeStore.filters })

const detailOpen = ref(false)
const viewingEmployee = ref<EmployeeResponse | null>(null)

const formOpen = ref(false)
const formMode = ref<EmployeeFormMode>('create')
const editingEmployee = ref<EmployeeResponse | null>(null)
const formSaving = ref(false)
const formFieldErrors = ref<EmployeeFieldError[]>([])
const formBanner = ref<string | null>(null)

const confirmOpen = ref(false)
const confirmAction = ref<ConfirmAction>('delete')
/** The employee the confirm dialog is about. */
const confirmEmployee = ref<EmployeeResponse | null>(null)
/** The edited values waiting for "Save changes?" to be confirmed. */
const pendingValues = ref<EmployeeRequest | null>(null)
const pendingPhoto = ref<PhotoChange>()
const confirmLoading = ref(false)
const confirmError = ref<string | null>(null)

// Computed
/** Without the permission the Add button is hidden (owner's request 2026-12-31). For show only: the server must check too. */
const canCreate = computed(() => auth.permissions.includes(EMPLOYEE_ACTION_PERMISSIONS.create))

/** True until the first answer arrives; later reloads keep the old list on screen. */
const isFirstLoad = computed(() => employeeStore.list === null && employeeStore.listStatus !== 'error')

const roleFilterItems = computed(() => employeeStore.roleOptions.map(role => ({
  id: role.id,
  label: pickLocalizedName(role.name, role.nameEn, locale.value)
})))

const branchFilterItems = computed(() => employeeStore.branchOptions.map(branch => ({
  id: branch.id,
  label: pickLocalizedName(branch.name, branch.nameEn, locale.value)
})))

const statusFilterItems = computed(() => [
  { value: 'all', label: t('employees.filters.allStatuses') },
  { value: 'active', label: t('employees.status.active') },
  { value: 'inactive', label: t('employees.status.inactive') }
])

/** Look and words of the confirm dialog for the action it is asking about. */
const confirmCopy = computed<{ status: ConfirmStatus, title: string, description: string, confirmLabel: string }>(() => {
  const name = confirmEmployee.value ? nameOf(confirmEmployee.value) : ''
  if (confirmAction.value === 'save') {
    return { status: 'info', title: t('employees.confirm.saveTitle', { name }), description: t('employees.confirm.saveText'), confirmLabel: t('employees.confirm.saveConfirm') }
  }
  if (confirmAction.value === 'restore') {
    return { status: 'success', title: t('employees.confirm.restoreTitle', { name }), description: t('employees.confirm.restoreText'), confirmLabel: t('employees.confirm.restoreConfirm') }
  }
  if (confirmAction.value === 'turnOff') {
    return { status: 'warning', title: t('employees.confirm.turnOffTitle', { name }), description: t('employees.confirm.turnOffText'), confirmLabel: t('employees.confirm.turnOffConfirm') }
  }
  if (confirmAction.value === 'turnOn') {
    return { status: 'success', title: t('employees.confirm.turnOnTitle', { name }), description: t('employees.confirm.restoreText'), confirmLabel: t('employees.confirm.turnOnConfirm') }
  }
  return { status: 'error', title: t('employees.confirm.deleteTitle', { name }), description: t('employees.confirm.deleteText'), confirmLabel: t('employees.confirm.deleteConfirm') }
})

// Watchers
// Wait a moment after the last change (typing a name), then load the first page for the new filters.
watch(filters, () => {
  clearTimeout(filterTimer)
  filterTimer = setTimeout(() => {
    void employeeStore.setFilters(filters)
  }, EMPLOYEE_SEARCH_DELAY_MS)
})

// Functions
function onCreate() {
  openForm('create', null)
}

function onView(employee: EmployeeResponse) {
  viewingEmployee.value = employee
  detailOpen.value = true
}

function onEdit(employee: EmployeeResponse) {
  openForm('edit', employee)
}

/** Create saves at once; an edit asks "Save changes?" first. */
async function onFormSubmit(values: EmployeeRequest, photo: PhotoChange) {
  if (formMode.value === 'create') {
    await saveForm(values, photo)
    return
  }
  pendingValues.value = values
  pendingPhoto.value = photo
  openConfirm('save', editingEmployee.value)
}

function onDelete(employee: EmployeeResponse) {
  openConfirm('delete', employee)
}

function onRestore(employee: EmployeeResponse) {
  openConfirm('restore', employee)
}

/** The status switch. The same change as delete / restore, asked in its own words. */
function onChangeStatus(employee: EmployeeResponse, active: boolean) {
  openConfirm(active ? 'turnOn' : 'turnOff', employee)
}

async function onConfirm() {
  if (confirmAction.value === 'save') {
    await confirmSave()
    return
  }
  const isTurningOn = confirmAction.value === 'restore' || confirmAction.value === 'turnOn'
  await confirmStatusChange(isTurningOn)
}

function onClearFilters() {
  Object.assign(filters, emptyEmployeeFilters())
}

/** The edit was confirmed: save it. Problems go back to the form, which is still open under the dialog. */
async function confirmSave() {
  const values = pendingValues.value
  if (!values) return
  confirmLoading.value = true
  const saved = await saveForm(values, pendingPhoto.value)
  confirmLoading.value = false
  confirmOpen.value = false
  if (saved) pendingValues.value = null
}

/** Turns the employee off (switch or delete) or back on (switch or restore). Problems show inside the dialog. */
async function confirmStatusChange(active: boolean) {
  const employee = confirmEmployee.value
  if (!employee) return
  confirmLoading.value = true
  confirmError.value = null
  try {
    await employeeStore.changeStatus(employee.id, active)
    confirmOpen.value = false
    // The list has active employees only, so say where a turned-off one went.
    if (active) showSuccess(t('employees.toast.restored', { name: nameOf(employee) }))
    else showSuccess(t('employees.toast.deleted', { name: nameOf(employee) }), t('employees.toast.deletedHelp'))
  } catch (error) {
    confirmError.value = t(employeeStatusErrorKey(toProblem(error)))
  } finally {
    confirmLoading.value = false
  }
}

/** Creates or updates the employee. Returns true when saved; on failure the form shows what went wrong. */
async function saveForm(values: EmployeeRequest, photo: PhotoChange): Promise<boolean> {
  formSaving.value = true
  formBanner.value = null
  formFieldErrors.value = []
  try {
    if (formMode.value === 'create') {
      const created = await employeeStore.create(values)
      await savePhoto(created, photo)
      showSuccess(t('employees.toast.created', { code: created.employeeCode }))
    } else if (editingEmployee.value) {
      const updated = await employeeStore.update(editingEmployee.value.id, values)
      await savePhoto(updated, photo)
      showSuccess(t('employees.toast.updated'))
    }
    formOpen.value = false
    return true
  } catch (error) {
    const keys = employeeSaveErrorKeys(toProblem(error))
    formFieldErrors.value = keys.fields.map(field => ({ name: field.name, message: t(field.messageKey) }))
    formBanner.value = keys.bannerKey ? t(keys.bannerKey) : null
    return false
  } finally {
    formSaving.value = false
  }
}

/**
 * Saves the photo of an employee who is saved already. A failure must not keep the form open: saving again would
 * add the same person twice. So it only tells the person to try the photo again.
 */
async function savePhoto(employee: EmployeeResponse, photo: PhotoChange) {
  if (photo === undefined) return
  try {
    await employeeStore.changePhoto(employee, photo)
  } catch {
    toast.add({
      title: t('employees.toast.photoFailed'),
      description: t('employees.toast.photoFailedHelp', { name: nameOf(employee) }),
      color: 'error',
      icon: 'i-lucide-circle-alert',
      duration: PHOTO_FAILED_TOAST_MS
    })
  }
}

function openConfirm(action: ConfirmAction, employee: EmployeeResponse | null) {
  confirmAction.value = action
  confirmEmployee.value = employee
  confirmError.value = null
  confirmOpen.value = true
}

function openForm(mode: EmployeeFormMode, employee: EmployeeResponse | null) {
  formMode.value = mode
  editingEmployee.value = employee
  formFieldErrors.value = []
  formBanner.value = null
  formOpen.value = true
  // Try again here if the roles and branches failed to load when the page opened.
  if (employeeStore.optionsStatus === 'error') void employeeStore.loadOptions()
}

function showSuccess(title: string, description?: string) {
  toast.add({ title, description, color: 'success', icon: 'i-lucide-circle-check', duration: SUCCESS_TOAST_MS })
}

/** The employee's name in the chosen language (Khmer name when there is no English one). */
function nameOf(employee: EmployeeResponse): string {
  return pickLocalizedName(employee.fullName, employee.fullNameEn, locale.value)
}
</script>
