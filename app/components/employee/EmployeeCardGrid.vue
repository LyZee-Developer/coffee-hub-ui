<!--
  The employee list as cards, like the Branch cards: name, code and job title, status, role, branches and phone.
  Presentational: the page passes the employees and handles the emitted actions.
-->
<template>
  <ul class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <li
      v-for="employee in employees"
      :key="employee.id"
      :class="[
        'flex flex-col gap-4 rounded-xl bg-default p-5 ring ring-default',
        !employee.active && 'opacity-70'
      ]"
    >
      <div class="flex items-start gap-3">
        <PhotoAvatar
          :src="employeePhotoUrl(employee)"
          :name="employee.fullNameEn ?? employee.fullName"
          size="lg"
          class="shrink-0"
        />
        <div class="min-w-0 flex-1">
          <p class="truncate font-medium text-highlighted">
            {{ pickLocalizedName(employee.fullName, employee.fullNameEn, locale) }}
          </p>
          <p class="truncate text-sm text-muted">
            <span class="tabular-nums">{{ employee.employeeCode }}</span>
            <template v-if="employee.jobTitle">
              · {{ employee.jobTitle }}
            </template>
          </p>
        </div>
        <EmployeeStatusSwitch
          :employee="employee"
          :busy="busyIds.includes(employee.id)"
          class="shrink-0"
          @change="active => emit('changeStatus', employee, active)"
        />
      </div>

      <dl class="flex flex-col gap-2 text-sm">
        <div class="flex items-start gap-2">
          <dt class="flex shrink-0 items-center text-muted">
            <UIcon
              name="i-lucide-id-card"
              class="size-4"
              aria-hidden="true"
            />
            <span class="sr-only">{{ t('employees.fields.role') }}</span>
          </dt>
          <dd class="min-w-0 break-words">
            {{ employee.role ? pickLocalizedName(employee.role.name, employee.role.nameEn, locale) : t('employees.noRole') }}
          </dd>
        </div>
        <div class="flex items-start gap-2">
          <dt class="flex shrink-0 items-center pt-0.5 text-muted">
            <UIcon
              name="i-lucide-store"
              class="size-4"
              aria-hidden="true"
            />
            <span class="sr-only">{{ t('employees.fields.branches') }}</span>
          </dt>
          <dd class="min-w-0">
            <EmployeeBranchList
              :employee="employee"
              :limit="BRANCHES_SHOWN"
            />
          </dd>
        </div>
        <div class="flex items-start gap-2">
          <dt class="flex shrink-0 items-center text-muted">
            <UIcon
              name="i-lucide-phone"
              class="size-4"
              aria-hidden="true"
            />
            <span class="sr-only">{{ t('employees.fields.phone1') }}</span>
          </dt>
          <dd class="min-w-0 break-words tabular-nums">
            {{ formatSavedPhone(employee.phone1) ?? EMPTY_VALUE }}
          </dd>
        </div>
      </dl>

      <div class="mt-auto flex items-center justify-between border-t border-default pt-3">
        <span class="text-sm text-muted">
          {{ employee.hasLogin ? t('employees.login.has', { username: employee.username }) : t('employees.login.none') }}
        </span>
        <EmployeeRowActions
          :employee="employee"
          :busy="busyIds.includes(employee.id)"
          @view="emit('view', employee)"
          @edit="emit('edit', employee)"
          @delete="emit('delete', employee)"
          @restore="emit('restore', employee)"
        />
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
// Imports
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

/** Shown when the employee has no value for a fact. */
const EMPTY_VALUE = '—'
/** Branch names shown on a card before "+N" (the detail view lists them all). */
const BRANCHES_SHOWN = 2
</script>
