<!--
  Row actions: kebab menu with only the items that apply to this employee (hidden, not disabled).
  The owner's own row gets a pencil button instead (no dangerous action exists to hide).
  While an immediate action runs, a small spinner replaces the trigger.
  Presentational: props in, events out. Spec: docs/features/02-employee-management/ui-spec.md section 4.5.
  Desktop hover reveal: the row must carry `group/row`; the trigger hides itself on fine pointers from lg up
  until the row is hovered, focused or the menu is open.
-->
<template>
  <span
    v-if="busy"
    class="inline-flex items-center justify-center"
    :class="size === 'lg' ? 'size-9' : 'size-7'"
  >
    <UIcon
      name="i-lucide-loader-circle"
      aria-hidden="true"
      class="size-4 text-muted motion-safe:animate-spin"
    />
  </span>

  <UButton
    v-else-if="isSelf"
    type="button"
    color="neutral"
    variant="ghost"
    :size="size"
    square
    icon="i-lucide-pencil"
    :aria-label="t('employees.actions.editSelf')"
    :class="[triggerClass, revealClass]"
    @click="emit('edit')"
  />

  <UDropdownMenu
    v-else
    :items="items"
    :content="{ align: 'end', sideOffset: 4 }"
    :modal="false"
  >
    <UButton
      type="button"
      color="neutral"
      variant="ghost"
      :size="size"
      square
      icon="i-lucide-ellipsis"
      :aria-label="t('employees.actions.menuFor', { name: employee.fullName })"
      :class="[triggerClass, revealClass]"
    />
  </UDropdownMenu>
</template>

<script lang="ts">
export type EmployeeAction = 'reset-password' | 'unlock' | 'disable-login' | 'enable-login' | 'deactivate' | 'reactivate'
</script>

<script setup lang="ts">
// Imports
import type { DropdownMenuItem } from '@nuxt/ui'
import type { EmployeeResponse } from '~/types/employee'

// Constants
const { t } = useI18n()

const props = withDefaults(defineProps<{
  employee: EmployeeResponse
  isSelf: boolean
  busy?: boolean
  /** `sm` (28px) in the table, `lg` (36px) in the mobile list. */
  size?: 'sm' | 'lg'
}>(), {
  busy: false,
  size: 'sm'
})

const emit = defineEmits<{
  edit: []
  action: [action: EmployeeAction]
}>()

const triggerClass = 'text-muted hover:text-default data-[state=open]:bg-elevated data-[state=open]:text-default'

// From lg up with a mouse, show the trigger on row hover / keyboard focus / while open (4.5).
// Touch devices and narrower screens always show it.
const revealClass = 'motion-safe:transition-opacity lg:pointer-fine:not-data-[state=open]:not-group-hover/row:not-group-focus-within/row:opacity-0'

// Computed
const items = computed<DropdownMenuItem[][]>(() => {
  const { employee } = props
  const edit: DropdownMenuItem = { label: t('employees.actions.editDetails'), icon: 'i-lucide-pencil', onSelect: () => emit('edit') }

  // Inactive: login actions are not offered (ui-spec Q4, kept as a UI choice per 11a).
  if (!employee.active) {
    return [[edit, { label: t('employees.actions.reactivate'), icon: 'i-lucide-user-check', onSelect: () => emit('action', 'reactivate') }]]
  }

  const first: DropdownMenuItem[] = [edit]
  if (employee.login.locked) {
    first.push({ label: t('employees.actions.unlock'), icon: 'i-lucide-lock-open', onSelect: () => emit('action', 'unlock') })
  }

  const access: DropdownMenuItem[] = [
    { label: t('employees.actions.resetPassword'), icon: 'i-lucide-key-round', onSelect: () => emit('action', 'reset-password') },
    employee.login.enabled
      ? { label: t('employees.actions.disableLogin'), icon: 'i-lucide-user-lock', onSelect: () => emit('action', 'disable-login') }
      : { label: t('employees.actions.enableLogin'), icon: 'i-lucide-log-in', onSelect: () => emit('action', 'enable-login') }
  ]

  // Destructive item last and separated (10).
  const danger: DropdownMenuItem[] = [
    { label: t('employees.actions.deactivate'), icon: 'i-lucide-user-x', color: 'error', onSelect: () => emit('action', 'deactivate') }
  ]

  return [first, access, danger]
})
</script>
