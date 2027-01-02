<!--
  /reports/employees (Reports > Employee Report): look up employees with filters and download them as an Excel file
  (docs/features/04-organisation/employee-report-api-requests.md). Read only: employees are changed on /employees.
  The file has every employee that matches the filters, not only the page on screen.
  Data path: this page -> store/employeeReport -> service/employee -> API; roles and branches come from store/employee.
-->
<template>
  <main class="mx-auto flex w-full max-w-[1440px] flex-col gap-6 py-2 sm:py-6">
    <div>
      <UButton
        to="/reports"
        color="neutral"
        variant="ghost"
        icon="i-lucide-arrow-left"
        :label="t('reports.backToReports')"
        class="-ms-2.5"
      />

      <div class="mt-2 flex flex-wrap items-center gap-3">
        <div class="min-w-0 flex-1 basis-64">
          <h1 class="flex items-center gap-2 text-2xl font-medium text-highlighted">
            {{ t('reports.employees.title') }}
            <span
              v-if="reportStore.list"
              class="inline-flex min-h-6 min-w-6 items-center justify-center rounded-md bg-accented px-1.5 text-caption font-medium text-default tabular-nums"
            >{{ reportStore.list.totalElements }}</span>
          </h1>
          <p class="mt-1 text-sm text-muted">
            {{ t('employeeReport.subtitle') }}
          </p>
        </div>

        <UButton
          type="button"
          color="primary"
          icon="i-lucide-file-spreadsheet"
          :label="t('employeeReport.export.button')"
          :loading="reportStore.exporting"
          :disabled="reportStore.employees.length === 0"
          @click="onExport"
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
        :items="roleItems"
        value-key="id"
        :search-input="false"
        clear
        :placeholder="t('employees.filters.allRoles')"
        :aria-label="t('employees.filters.role')"
        class="w-full"
      />
      <USelectMenu
        v-model="filters.branchId"
        :items="branchItems"
        value-key="id"
        clear
        :placeholder="t('employees.filters.allBranches')"
        :aria-label="t('employees.filters.branch')"
        class="w-full"
      />
      <USelect
        v-model="filters.status"
        :items="statusItems"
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
      v-else-if="reportStore.listStatus === 'error'"
      icon="i-lucide-circle-alert"
      :title="t('employees.page.loadFailedTitle')"
      :description="t('employees.page.loadFailedText')"
      :actions="[{ label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: () => reportStore.loadList() }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <UEmpty
      v-else-if="reportStore.employees.length === 0 && hasEmployeeReportFilters(reportStore.filters)"
      icon="i-lucide-search-x"
      :title="t('employees.page.noMatchTitle')"
      :description="t('employees.page.noMatchText')"
      :actions="[{ label: t('employees.filters.clear'), color: 'neutral', variant: 'soft', icon: 'i-lucide-x', onClick: onClearFilters }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <UEmpty
      v-else-if="reportStore.employees.length === 0"
      icon="i-lucide-users"
      :title="t('employees.page.emptyTitle')"
      :description="t('employeeReport.emptyText')"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <template v-else>
      <EmployeeReportTable
        :employees="reportStore.employees"
        :sort="reportStore.sort"
        :loading="reportStore.listStatus === 'loading'"
        @sort="onSort"
      />

      <TablePagination
        v-if="reportStore.list"
        :page="reportStore.list"
        @change-page="reportStore.loadList"
        @change-size="reportStore.changePageSize"
      />
    </template>
  </main>
</template>

<script setup lang="ts">
// Imports
import TablePagination from '~/components/common/TablePagination.vue'
import EmployeeReportTable from '~/components/report/EmployeeReportTable.vue'
import { EMPLOYEE_SEARCH_DELAY_MS } from '~/constant/EmployeeConstant'
import { EMPLOYEE_EXPORT_MAX_ROWS, EMPLOYEE_REPORT_STATUS_FILTERS } from '~/constant/EmployeeReportConstant'
import { useEmployeeStore } from '~/store/employee'
import { useEmployeeReportStore } from '~/store/employeeReport'
import type { EmployeeReportFilters, EmployeeReportSortField } from '~/types/employeeReport'

// Constants
const { t, locale } = useI18n()
const toast = useToast()
const reportStore = useEmployeeReportStore()
const employeeStore = useEmployeeStore()

useHead({ title: () => t('pageTitle', { page: t('reports.employees.title') }) })

const SKELETON_ROWS = 6
// Design system 8.12: success toasts show for 4s. A problem stays longer: it says what to do next.
const SUCCESS_TOAST_MS = 4000
const ERROR_TOAST_MS = 8000

/** Timer of the search delay (EMPLOYEE_SEARCH_DELAY_MS). Not reactive: nothing on screen depends on it. */
let filterTimer: ReturnType<typeof setTimeout> | undefined

// Hooks
onMounted(() => {
  void reportStore.loadList(0)
  // Roles and branches for the filters.
  void employeeStore.loadOptions()
})

onBeforeUnmount(() => {
  clearTimeout(filterTimer)
})

// Refs
/** What the filter inputs show; sent to the store a moment after the last change. */
const filters = reactive<EmployeeReportFilters>({ ...reportStore.filters })

// Computed
/** True until the first answer arrives; later reloads keep the old list on screen. */
const isFirstLoad = computed(() => reportStore.list === null && reportStore.listStatus !== 'error')

const roleItems = computed(() => employeeStore.roleOptions.map(role => ({
  id: role.id,
  label: pickLocalizedName(role.name, role.nameEn, locale.value)
})))

const branchItems = computed(() => employeeStore.branchOptions.map(branch => ({
  id: branch.id,
  label: pickLocalizedName(branch.name, branch.nameEn, locale.value)
})))

const statusItems = computed(() => EMPLOYEE_REPORT_STATUS_FILTERS.map(({ value, labelKey }) => ({ value, label: t(labelKey) })))

// Watchers
// Wait a moment after the last change (typing a name), then load the first page for the new filters.
watch(filters, () => {
  clearTimeout(filterTimer)
  filterTimer = setTimeout(() => {
    void reportStore.setFilters(filters)
  }, EMPLOYEE_SEARCH_DELAY_MS)
})

// Functions
/** Downloads the Excel file for the filters on screen. */
async function onExport() {
  // Asking first is clearer: the server's reason can't be read from a failed file download.
  if ((reportStore.list?.totalElements ?? 0) > EMPLOYEE_EXPORT_MAX_ROWS) {
    showError(t('employeeReport.export.tooManyTitle'), t('employeeReport.export.tooManyText', { max: EMPLOYEE_EXPORT_MAX_ROWS }))
    return
  }
  try {
    const file = await reportStore.exportExcel(locale.value)
    const fileName = employeeReportFileName(new Date())
    downloadBlob(file, fileName)
    toast.add({
      title: t('employeeReport.export.done'),
      description: fileName,
      color: 'success',
      icon: 'i-lucide-circle-check',
      duration: SUCCESS_TOAST_MS
    })
  } catch {
    showError(t('employeeReport.export.failedTitle'), t('employeeReport.export.failedText'))
  }
}

function onSort(field: EmployeeReportSortField) {
  void reportStore.setSort(nextEmployeeReportSort(reportStore.sort, field))
}

function onClearFilters() {
  Object.assign(filters, defaultEmployeeReportFilters())
}

function showError(title: string, description: string) {
  toast.add({ title, description, color: 'error', icon: 'i-lucide-circle-alert', duration: ERROR_TOAST_MS })
}
</script>
