<!--
  Status column content: the normal state is quiet text ("Active"); only states that need attention get a chip.
  Shared by the table, the mobile list and the edit slide-over, so the rules live in one place.
  Presentational: props in, nothing out. Spec: docs/features/02-employee-management/ui-spec.md section 4.1.1.
-->
<template>
  <div class="flex flex-wrap items-center gap-1.5">
    <span
      v-if="isQuiet"
      class="inline-flex items-center gap-1.5 text-sm text-default"
    >
      <span
        aria-hidden="true"
        class="size-1.5 shrink-0 rounded-full bg-success-600 dark:bg-success-400"
      />
      {{ t('employees.status.active') }}
    </span>

    <UBadge
      v-for="chip in chips"
      :key="chip.key"
      :color="chip.color"
      variant="soft"
      :label="chip.label"
      class="whitespace-nowrap"
    />
  </div>
</template>

<script setup lang="ts">
// Imports
import type { EmployeeLogin } from '~/types/employee'

// Constants
interface StatusChip {
  key: string
  label: string
  color: 'neutral' | 'warning' | 'info'
}

const { t } = useI18n()

const props = defineProps<{
  active: boolean
  login: Pick<EmployeeLogin, 'enabled' | 'locked' | 'lockedUntil' | 'passwordChangeRequired'>
}>()

// Computed
// Priority: Inactive (alone) > Login disabled > Locked > Password change pending (4.1.1).
// `locked` is trusted as sent; the browser does not compare lockedUntil with the clock.
const chips = computed<StatusChip[]>(() => {
  if (!props.active) return [{ key: 'inactive', label: t('employees.status.inactive'), color: 'neutral' }]

  const list: StatusChip[] = []
  if (!props.login.enabled) list.push({ key: 'disabled', label: t('employees.status.loginDisabled'), color: 'neutral' })
  if (props.login.locked) {
    const until = formatClockTime(props.login.lockedUntil)
    list.push({ key: 'locked', label: until ? t('employees.status.lockedUntil', { time: until }) : t('employees.status.locked'), color: 'warning' })
  }
  if (props.login.passwordChangeRequired) list.push({ key: 'pending', label: t('employees.status.passwordChangePending'), color: 'info' })
  return list
})

const isQuiet = computed(() => chips.value.length === 0)
</script>
