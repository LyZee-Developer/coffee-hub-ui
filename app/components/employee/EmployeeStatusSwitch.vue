<!--
  The status of an employee as a switch: Active or Turned off (owner's request 2026-12-31).
  A click only asks for the change; the page confirms it first, so the switch moves when the change is saved.
  It does the same as Delete / Restore on the row, so it needs the same permission.
-->
<template>
  <UTooltip :text="tooltip">
    <USwitch
      :model-value="employee.active"
      color="success"
      :label="employee.active ? t('employees.status.active') : t('employees.status.inactive')"
      :loading="busy"
      :aria-label="t('employees.actions.statusAria', { name: employeeName })"
      :aria-disabled="!canChange"
      :class="['w-fit', !canChange && 'opacity-40']"
      :ui="{ label: 'whitespace-nowrap' }"
      @update:model-value="onSwitch"
    />
  </UTooltip>
</template>

<script setup lang="ts">
// Imports
import { EMPLOYEE_ACTION_PERMISSIONS } from '~/constant/PermissionConstant'
import { useAuthStore } from '~/store/auth'
import type { EmployeeResponse } from '~/types/employee'

// Constants
const props = defineProps<{
  employee: EmployeeResponse
  /** True while the status is being saved. */
  busy: boolean
}>()

const emit = defineEmits<{
  /** The status the person asked for. */
  change: [active: boolean]
}>()

const { t, locale } = useI18n()
const auth = useAuthStore()
const { showLockedAction } = useLockedNotice()

// Computed
const canChange = computed(() => auth.permissions.includes(EMPLOYEE_ACTION_PERMISSIONS.delete))
const employeeName = computed(() => pickLocalizedName(props.employee.fullName, props.employee.fullNameEn, locale.value))

const tooltip = computed(() => {
  const label = props.employee.active ? t('employees.actions.turnOff') : t('employees.actions.turnOn')
  return canChange.value ? label : t('nav.lockedItem', { page: label })
})

// Functions
function onSwitch() {
  if (canChange.value) emit('change', !props.employee.active)
  else showLockedAction(t('employees.locked.status'))
}
</script>
