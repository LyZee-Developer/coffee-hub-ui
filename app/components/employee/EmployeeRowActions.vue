<!--
  The icon buttons on an employee row or card: view, edit, and delete (turn off) or restore (turn back on).
  It only emits; the page asks for confirmation and does the work.
  Without the permission a button looks disabled, and a click opens the "can't access" popup instead (owner's
  request 2026-12-31). For show only, not security: the server must check permissions too.
-->
<template>
  <div class="flex items-center justify-end gap-1">
    <UTooltip :text="t('employees.actions.view')">
      <UButton
        type="button"
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-eye"
        :aria-label="t('employees.actions.viewAria', { name: employeeName })"
        @click="emit('view')"
      />
    </UTooltip>

    <UTooltip :text="tooltipOf('employees.actions.edit', canUpdate)">
      <UButton
        type="button"
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-pencil"
        :aria-label="t('employees.actions.editAria', { name: employeeName })"
        :disabled="busy"
        v-bind="canUpdate ? {} : LOCKED_LOOK"
        @click="onEdit"
      />
    </UTooltip>

    <UTooltip
      v-if="employee.active"
      :text="tooltipOf('employees.actions.delete', canDelete)"
    >
      <UButton
        type="button"
        color="error"
        variant="ghost"
        size="sm"
        icon="i-lucide-trash-2"
        :aria-label="t('employees.actions.deleteAria', { name: employeeName })"
        :loading="busy"
        v-bind="canDelete ? {} : LOCKED_LOOK"
        @click="onDelete"
      />
    </UTooltip>

    <UTooltip
      v-else
      :text="tooltipOf('employees.actions.restore', canDelete)"
    >
      <UButton
        type="button"
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-rotate-ccw"
        :aria-label="t('employees.actions.restoreAria', { name: employeeName })"
        :loading="busy"
        v-bind="canDelete ? {} : LOCKED_LOOK"
        @click="onRestore"
      />
    </UTooltip>
  </div>
</template>

<script setup lang="ts">
// Imports
import { EMPLOYEE_ACTION_PERMISSIONS } from '~/constant/PermissionConstant'
import { useAuthStore } from '~/store/auth'
import type { EmployeeResponse } from '~/types/employee'

// Constants
const props = defineProps<{
  employee: EmployeeResponse
  busy: boolean
}>()

const emit = defineEmits<{
  view: []
  edit: []
  delete: []
  restore: []
}>()

const { t, locale } = useI18n()
const auth = useAuthStore()
const { showLockedAction } = useLockedNotice()

/** Not the real `disabled`: a disabled button gets no click, so it couldn't open the popup. */
const LOCKED_LOOK = { 'aria-disabled': true, 'class': 'cursor-not-allowed opacity-40' } as const

// Computed
const canUpdate = computed(() => auth.permissions.includes(EMPLOYEE_ACTION_PERMISSIONS.update))
const canDelete = computed(() => auth.permissions.includes(EMPLOYEE_ACTION_PERMISSIONS.delete))
const employeeName = computed(() => pickLocalizedName(props.employee.fullName, props.employee.fullNameEn, locale.value))

// Functions
function onEdit() {
  if (canUpdate.value) emit('edit')
  else showLockedAction(t('employees.locked.edit'))
}

function onDelete() {
  if (canDelete.value) emit('delete')
  else showLockedAction(t('employees.locked.delete'))
}

function onRestore() {
  if (canDelete.value) emit('restore')
  else showLockedAction(t('employees.locked.restore'))
}

/** "Edit", or "Edit (locked: no permission)". */
function tooltipOf(labelKey: string, isAllowed: boolean) {
  const label = t(labelKey)
  return isAllowed ? label : t('nav.lockedItem', { page: label })
}
</script>
