<!--
  One user account: the person, the username, what the login can do now, and its buttons.
  The row opens to show the sign-in details. Presentational: the parent component does the work.
-->
<template>
  <div>
    <div class="flex items-center gap-2 p-2 sm:gap-3 sm:p-3">
      <button
        type="button"
        class="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1 py-1 text-start hover:bg-elevated/60 focus-visible:outline-2 focus-visible:outline-primary sm:gap-3"
        :aria-expanded="isOpen"
        :aria-controls="detailsId"
        @click="isOpen = !isOpen"
      >
        <UIcon
          name="i-lucide-chevron-right"
          :class="['size-4 shrink-0 text-muted', { 'rotate-90': isOpen }]"
          aria-hidden="true"
        />
        <UAvatar
          :alt="employee.fullNameEn ?? employee.fullName"
          class="hidden shrink-0 sm:inline-flex"
        />
        <span class="min-w-0 flex-1">
          <span class="block break-words text-sm font-medium text-highlighted">{{ name }}</span>
          <span class="block break-words text-caption text-muted">{{ account.username }} · {{ roleName }}</span>
        </span>
        <UBadge
          :color="STATUS_COLORS[status]"
          variant="subtle"
          :label="t(`userAccounts.status.${status}`)"
          class="shrink-0"
        />
      </button>
      <div class="flex shrink-0">
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          size="sm"
          icon="i-lucide-key-round"
          :title="t('userAccounts.actions.resetPassword')"
          :aria-label="t('userAccounts.actions.resetPasswordAria', { name })"
          @click="emit('reset-password')"
        />
        <UButton
          v-if="account.enabled"
          type="button"
          color="error"
          variant="ghost"
          size="sm"
          icon="i-lucide-user-x"
          :title="t('userAccounts.actions.disable')"
          :aria-label="t('userAccounts.actions.disableAria', { name })"
          @click="emit('disable')"
        />
        <UButton
          v-else
          type="button"
          color="success"
          variant="ghost"
          size="sm"
          icon="i-lucide-user-check"
          :title="t('userAccounts.actions.enable')"
          :aria-label="t('userAccounts.actions.enableAria', { name })"
          @click="emit('enable')"
        />
      </div>
    </div>

    <div
      v-show="isOpen"
      :id="detailsId"
      class="border-t border-default px-4 py-3 sm:ps-12"
    >
      <dl class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div
          v-for="detail in details"
          :key="detail.label"
        >
          <dt class="text-caption text-muted">
            {{ detail.label }}
          </dt>
          <dd class="text-sm text-default tabular-nums">
            {{ detail.value }}
          </dd>
        </div>
      </dl>
      <p
        v-if="account.locked"
        class="mt-3 flex items-center gap-2 text-sm text-muted"
      >
        <UIcon
          name="i-lucide-info"
          class="size-4 shrink-0"
          aria-hidden="true"
        />
        {{ t('userAccounts.details.lockedHelp') }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
// Imports
import type { EmployeeAccount } from '~/types/userAccount'
import type { UserAccountStatus } from '~/utils/UserAccountUtils'

// Constants
const props = defineProps<EmployeeAccount>()

const emit = defineEmits<{
  'reset-password': []
  'disable': []
  'enable': []
}>()

const { t, locale } = useI18n()
const detailsId = useId()

const STATUS_COLORS: Record<UserAccountStatus, 'success' | 'warning' | 'neutral'> = {
  active: 'success',
  locked: 'warning',
  disabled: 'neutral'
}

// Refs
const isOpen = ref(false)

// Computed
const name = computed(() => pickLocalizedName(props.employee.fullName, props.employee.fullNameEn, locale.value))

const roleName = computed(() => {
  const role = props.employee.role
  return role ? pickLocalizedName(role.name, role.nameEn, locale.value) : t('employees.noRole')
})

const status = computed(() => userAccountStatus(props.account))

const details = computed(() => {
  const { account, employee } = props
  const lines = [
    { label: t('userAccounts.details.employeeCode'), value: employee.employeeCode },
    { label: t('userAccounts.details.lastLogin'), value: timeText(account.lastLoginAt) },
    { label: t('userAccounts.details.passwordChanged'), value: timeText(account.passwordChangedAt) },
    { label: t('userAccounts.details.created'), value: timeText(account.createdAt) }
  ]
  if (account.failedLoginAttempts > 0) {
    lines.push({ label: t('userAccounts.details.failedAttempts'), value: String(account.failedLoginAttempts) })
  }
  if (account.locked) {
    lines.push({ label: t('userAccounts.details.lockedUntil'), value: timeText(account.lockedUntil) })
  }
  return lines
})

// Functions
/** The time in the person's own time zone; null means it never happened. */
function timeText(time: string | null): string {
  return formatDateTime(time, locale.value) ?? t('userAccounts.details.never')
}
</script>
