<!--
  The employee list as a table (design system 8.6), like the Branch table. One row per employee with its
  row actions at the end. Presentational: the page passes the employees and handles the emitted actions.
-->
<template>
  <UTable
    :data="employees"
    :columns="columns"
    :ui="{
      root: 'rounded-xl bg-default ring ring-default',
      th: 'text-caption font-medium text-muted',
      td: 'text-sm text-default'
    }"
  >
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

    <template #role-cell="{ row }">
      <div class="min-w-0 max-w-48">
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

    <template #phone1-cell="{ row }">
      <span class="tabular-nums">{{ formatSavedPhone(row.original.phone1) ?? EMPTY_VALUE }}</span>
    </template>

    <template #active-cell="{ row }">
      <EmployeeStatusSwitch
        :employee="row.original"
        :busy="busyIds.includes(row.original.id)"
        @change="active => emit('changeStatus', row.original, active)"
      />
    </template>

    <template #actions-cell="{ row }">
      <EmployeeRowActions
        :employee="row.original"
        :busy="busyIds.includes(row.original.id)"
        @view="emit('view', row.original)"
        @edit="emit('edit', row.original)"
        @delete="emit('delete', row.original)"
        @restore="emit('restore', row.original)"
      />
    </template>
  </UTable>
</template>

<script setup lang="ts">
// Imports
import type { TableColumn } from '@nuxt/ui'
import PhotoAvatar from '~/components/common/PhotoAvatar.vue'
import EmployeeBranchList from '~/components/employee/EmployeeBranchList.vue'
import EmployeeRowActions from '~/components/employee/EmployeeRowActions.vue'
import EmployeeStatusSwitch from '~/components/employee/EmployeeStatusSwitch.vue'
import type { EmployeeResponse } from '~/types/employee'

// Constants
defineProps<{
  employees: EmployeeResponse[]
  /** Ids of employees whose status is being changed. */
  busyIds: number[]
}>()

const emit = defineEmits<{
  view: [employee: EmployeeResponse]
  edit: [employee: EmployeeResponse]
  delete: [employee: EmployeeResponse]
  restore: [employee: EmployeeResponse]
  changeStatus: [employee: EmployeeResponse, active: boolean]
}>()

const { t, locale } = useI18n()

/** Shown in a cell when the employee has no value for it. */
const EMPTY_VALUE = '—'
/** Branch names shown in a row before "+N" (the detail view lists them all). */
const BRANCHES_SHOWN = 2
/** Branches only show on wide screens and the phone on extra-wide ones (the cards and the detail view always show them). */
const WIDE_SCREEN_ONLY = 'hidden lg:table-cell'
const EXTRA_WIDE_SCREEN_ONLY = 'hidden xl:table-cell'
/** Keeps the row buttons visible at the right edge when the table scrolls sideways. */
const STICKY_RIGHT = 'sticky right-0 bg-default'

// Computed
// A computed (not a constant) so the headers change as soon as the language changes.
const columns = computed<TableColumn<EmployeeResponse>[]>(() => [
  { accessorKey: 'employeeCode', header: t('employees.fields.employeeCode') },
  { accessorKey: 'fullName', header: t('employees.fields.fullName') },
  { id: 'role', header: t('employees.fields.role') },
  { id: 'branches', header: t('employees.fields.branches'), meta: { class: { th: WIDE_SCREEN_ONLY, td: WIDE_SCREEN_ONLY } } },
  { accessorKey: 'phone1', header: t('employees.fields.phone1'), meta: { class: { th: EXTRA_WIDE_SCREEN_ONLY, td: EXTRA_WIDE_SCREEN_ONLY } } },
  { accessorKey: 'active', header: t('employees.fields.status') },
  {
    id: 'actions',
    header: () => h('span', { class: 'sr-only' }, t('employees.fields.actions')),
    meta: { class: { th: STICKY_RIGHT, td: STICKY_RIGHT } }
  }
])
</script>
