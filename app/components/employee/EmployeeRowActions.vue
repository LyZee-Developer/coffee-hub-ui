<!--
  The icon buttons on an employee row or card: view, edit, and delete (turn off) or restore (turn back on).
  Presentational: it only emits; the page asks for confirmation and does the work.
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

    <UTooltip :text="t('employees.actions.edit')">
      <UButton
        type="button"
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-pencil"
        :aria-label="t('employees.actions.editAria', { name: employeeName })"
        :disabled="busy"
        @click="emit('edit')"
      />
    </UTooltip>

    <UTooltip
      v-if="employee.active"
      :text="t('employees.actions.delete')"
    >
      <UButton
        type="button"
        color="error"
        variant="ghost"
        size="sm"
        icon="i-lucide-trash-2"
        :aria-label="t('employees.actions.deleteAria', { name: employeeName })"
        :loading="busy"
        @click="emit('delete')"
      />
    </UTooltip>

    <UTooltip
      v-else
      :text="t('employees.actions.restore')"
    >
      <UButton
        type="button"
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-rotate-ccw"
        :aria-label="t('employees.actions.restoreAria', { name: employeeName })"
        :loading="busy"
        @click="emit('restore')"
      />
    </UTooltip>
  </div>
</template>

<script setup lang="ts">
// Imports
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

// Computed
const employeeName = computed(() => pickLocalizedName(props.employee.fullName, props.employee.fullNameEn, locale.value))
</script>
