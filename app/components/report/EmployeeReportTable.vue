<!--
  The Employee Report as a table, with the same information as the Excel file. A click on Code, Full name or
  Hire date changes the order. ID card number, date of birth and address are left out on purpose (owner's choice
  2026-12-31). Presentational: the page passes the employees and handles the emitted order.
-->
<template>
  <UTable
    :data="employees"
    :columns="columns"
    :loading="loading"
    :ui="{
      root: 'rounded-xl bg-default ring ring-default',
      th: 'text-caption font-medium text-muted whitespace-nowrap',
      td: 'text-sm text-default'
    }"
  >
    <template
      v-for="field in EMPLOYEE_REPORT_SORT_FIELDS"
      :key="field"
      #[`${field}-header`]
    >
      <UButton
        type="button"
        color="neutral"
        variant="ghost"
        size="xs"
        :label="t(`employees.fields.${field}`)"
        :trailing-icon="sortIconOf(field)"
        :aria-label="sortAriaOf(field)"
        class="-mx-2"
        @click="emit('sort', field)"
      />
    </template>

    <template #employeeCode-cell="{ row }">
      <span class="font-medium text-highlighted tabular-nums">{{ row.original.employeeCode }}</span>
    </template>

    <template #fullName-cell="{ row }">
      <div class="flex max-w-72 items-center gap-3">
        <PhotoAvatar
          :src="employeePhotoUrl(row.original)"
          :name="row.original.fullNameEn ?? row.original.fullName"
          class="shrink-0"
        />
        <div class="min-w-0">
          <p class="truncate font-medium text-highlighted">
            {{ row.original.fullName }}
          </p>
          <p
            v-if="row.original.fullNameEn"
            class="truncate text-caption text-muted"
          >
            {{ row.original.fullNameEn }}
          </p>
        </div>
      </div>
    </template>

    <template #gender-cell="{ row }">
      {{ t(`employees.gender.${row.original.gender}`) }}
    </template>

    <template #phone1-cell="{ row }">
      <p class="whitespace-nowrap tabular-nums">
        {{ formatSavedPhone(row.original.phone1) ?? EMPTY_VALUE }}
      </p>
      <p
        v-if="row.original.phone2"
        class="whitespace-nowrap text-caption text-muted tabular-nums"
      >
        {{ formatSavedPhone(row.original.phone2) }}
      </p>
    </template>

    <template #role-cell="{ row }">
      <div class="max-w-48">
        <p class="truncate">
          {{ row.original.role ? pickLocalizedName(row.original.role.name, row.original.role.nameEn, locale) : t('employees.noRole') }}
        </p>
        <p
          v-if="row.original.jobTitle"
          class="truncate text-caption text-muted"
        >
          {{ row.original.jobTitle }}
        </p>
      </div>
    </template>

    <template #branches-cell="{ row }">
      <EmployeeBranchList
        :employee="row.original"
        :limit="BRANCHES_SHOWN"
      />
    </template>

    <template #hireDate-cell="{ row }">
      <span class="whitespace-nowrap">{{ formatDay(row.original.hireDate) }}</span>
    </template>

    <template #endDate-cell="{ row }">
      <span class="whitespace-nowrap">{{ formatDay(row.original.endDate) }}</span>
    </template>

    <template #username-cell="{ row }">
      {{ row.original.username ?? EMPTY_VALUE }}
    </template>

    <template #active-cell="{ row }">
      <UBadge
        :color="row.original.active ? 'success' : 'neutral'"
        variant="subtle"
        :label="row.original.active ? t('employees.status.active') : t('employees.status.inactive')"
      />
    </template>
  </UTable>
</template>

<script setup lang="ts">
// Imports
import type { TableColumn } from '@nuxt/ui'
import PhotoAvatar from '~/components/common/PhotoAvatar.vue'
import EmployeeBranchList from '~/components/employee/EmployeeBranchList.vue'
import { EMPLOYEE_REPORT_SORT_FIELDS } from '~/constant/EmployeeReportConstant'
import type { EmployeeResponse } from '~/types/employee'
import type { EmployeeReportSort, EmployeeReportSortField } from '~/types/employeeReport'

// Constants
const props = defineProps<{
  employees: EmployeeResponse[]
  sort: EmployeeReportSort
  loading: boolean
}>()

const emit = defineEmits<{
  sort: [field: EmployeeReportSortField]
}>()

const { t, locale } = useI18n()

/** Shown in a cell when the employee has no value for it. */
const EMPTY_VALUE = '—'
/** Branch names shown in a row before "+N" (the Excel file lists them all). */
const BRANCHES_SHOWN = 2

// Computed
// A computed (not a constant) so the headers change as soon as the language changes.
const columns = computed<TableColumn<EmployeeResponse>[]>(() => [
  // These three have a button as heading: see the `-header` slots.
  { accessorKey: 'employeeCode' },
  { accessorKey: 'fullName' },
  { accessorKey: 'gender', header: t('employees.fields.gender') },
  { accessorKey: 'phone1', header: t('employees.fields.phone1') },
  { id: 'role', header: t('employees.fields.role') },
  { id: 'branches', header: t('employees.fields.branches') },
  { accessorKey: 'hireDate' },
  { accessorKey: 'endDate', header: t('employees.fields.endDate') },
  { accessorKey: 'username', header: t('employeeReport.username') },
  { accessorKey: 'active', header: t('employees.fields.status') }
])

// Functions
function sortIconOf(field: EmployeeReportSortField): string {
  if (props.sort.field !== field) return 'i-lucide-chevrons-up-down'
  return props.sort.descending ? 'i-lucide-arrow-down' : 'i-lucide-arrow-up'
}

/** The arrow is only a picture, so screen readers get the order in words. */
function sortAriaOf(field: EmployeeReportSortField): string {
  const column = t(`employees.fields.${field}`)
  if (props.sort.field !== field) return t('employeeReport.sort.by', { column })
  return t(props.sort.descending ? 'employeeReport.sort.descending' : 'employeeReport.sort.ascending', { column })
}

/** "5 Jan 2026" for a 'YYYY-MM-DD' date. Read as a local date, or some time zones would show the day before. */
function formatDay(isoDate: string | null): string {
  return formatShortDate(parseIsoDate(isoDate), locale.value) ?? EMPTY_VALUE
}
</script>
