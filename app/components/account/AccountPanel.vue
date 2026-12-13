<!--
  Signed-in home placeholder panel: who is signed in, their role and shop, and the two exits.
  Presentational: props in, events out. No API calls, no store. Replaced by the dashboard shell later.
  Spec: docs/features/01-authentication/ui-spec.md section B4.
-->
<template>
  <section
    :aria-busy="status === 'loading' || undefined"
    class="rounded-xl bg-default p-6 sm:p-8 sm:light:shadow-floating dark:border dark:border-default"
  >
    <!-- Loading: skeleton in the panel's real shape (B4.3) -->
    <template v-if="status === 'loading'">
      <div class="flex items-center gap-3">
        <USkeleton class="size-10 shrink-0 rounded-full" />
        <div class="min-w-0 flex-1">
          <USkeleton class="h-5 w-40 max-w-full" />
          <USkeleton class="mt-1.5 h-3.5 w-50 max-w-full" />
        </div>
      </div>
      <div class="mt-6 border-y border-default">
        <div class="flex items-center gap-3 py-3">
          <USkeleton class="h-4 w-16" />
          <USkeleton class="h-4 w-30" />
        </div>
        <div class="flex items-center gap-3 border-t border-default py-3">
          <USkeleton class="h-4 w-16" />
          <USkeleton class="h-4 w-30" />
        </div>
      </div>
      <div class="mt-6 flex flex-col gap-2 sm:flex-row">
        <USkeleton class="h-9 w-full sm:h-8 sm:w-24" />
        <USkeleton class="h-9 w-full sm:h-8 sm:w-24" />
      </div>
      <p class="sr-only">
        Loading your account
      </p>
    </template>

    <!-- Error: /auth/me failed for a reason other than 401 (B4.3) -->
    <template v-else-if="status === 'error'">
      <h1
        ref="heading"
        tabindex="-1"
        class="sr-only"
      >
        Home
      </h1>
      <UAlert
        role="alert"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        title="We couldn't load your account. Check your connection and try again."
        class="motion-safe:animate-fade-in"
      />
      <div class="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <UButton
          type="button"
          color="neutral"
          variant="soft"
          size="lg"
          icon="i-lucide-rotate-cw"
          label="Try again"
          :disabled="signingOut"
          :class="actionClass"
          @click="emit('retry')"
        />
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          size="lg"
          icon="i-lucide-log-out"
          :label="signingOut ? 'Signing out' : 'Sign out'"
          :loading="signingOut"
          :aria-busy="signingOut || undefined"
          :class="actionClass"
          @click="onSignOut"
        />
      </div>
    </template>

    <!-- Ready -->
    <template v-else>
      <div class="flex items-center gap-3">
        <UAvatar
          :text="initials"
          size="xl"
          aria-hidden="true"
          :ui="{ root: 'bg-canvas ring-1 ring-default dark:bg-elevated', fallback: 'text-sm text-default' }"
        />
        <div class="min-w-0">
          <!-- The page's subject is the signed-in person, so their name is the h1 (B4.4) -->
          <h1
            ref="heading"
            tabindex="-1"
            class="text-lg font-medium text-pretty break-words text-highlighted outline-none"
          >
            {{ fullName }}
          </h1>
          <p
            :title="email"
            class="truncate text-caption text-muted"
          >
            {{ email }}
          </p>
        </div>
      </div>

      <dl class="mt-6 border-y border-default">
        <div class="flex gap-3 py-3">
          <dt class="w-24 shrink-0 text-caption text-muted">
            Role
          </dt>
          <dd class="min-w-0 text-sm text-default">
            {{ ROLE_LABELS[role] }}
          </dd>
        </div>
        <div class="flex gap-3 border-t border-default py-3">
          <dt class="w-24 shrink-0 text-caption text-muted">
            Shop
          </dt>
          <dd class="min-w-0 text-sm break-words text-default">
            {{ shopName }}
          </dd>
        </div>
      </dl>

      <!-- No primary button: this page has no primary action (B4.1) -->
      <div class="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <UButton
          v-if="canSwitchShop"
          type="button"
          color="neutral"
          variant="soft"
          size="lg"
          icon="i-lucide-arrow-left-right"
          label="Switch shop"
          :disabled="signingOut"
          :class="actionClass"
          @click="emit('switch-shop')"
        />
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          size="lg"
          icon="i-lucide-log-out"
          :label="signingOut ? 'Signing out' : 'Sign out'"
          :loading="signingOut"
          :aria-busy="signingOut || undefined"
          :class="actionClass"
          @click="onSignOut"
        />
      </div>
    </template>

    <p
      class="sr-only"
      aria-live="polite"
    >
      {{ signingOut ? 'Signing out' : '' }}
    </p>
  </section>
</template>

<script lang="ts">
import type { EmployeeRole } from '~/types/auth'

export type AccountPanelStatus = 'loading' | 'ready' | 'error'
</script>

<script setup lang="ts">
// Constants
const props = withDefaults(defineProps<{
  fullName?: string
  email?: string
  role?: EmployeeRole
  shopName?: string
  /** Show "Switch shop" only when the employee has more than one shop (B4.1). */
  canSwitchShop?: boolean
  status?: AccountPanelStatus
  signingOut?: boolean
}>(), {
  fullName: '',
  email: '',
  role: 'CASHIER',
  shopName: '',
  canSwitchShop: false,
  status: 'ready',
  signingOut: false
})

const emit = defineEmits<{
  'switch-shop': []
  'sign-out': []
  'retry': []
}>()

// Role is plain text, not a coloured chip: it is not a status (B4.1)
const ROLE_LABELS: Record<EmployeeRole, string> = {
  OWNER: 'Owner',
  MANAGER: 'Manager',
  CASHIER: 'Cashier'
}

// Full width and 36px on phones (stacked, Switch shop first); inline and 32px (md) from sm up (B10)
const actionClass = 'w-full justify-center sm:w-auto sm:gap-1.5 sm:px-2.5 sm:py-1.5'

const heading = useTemplateRef('heading')

// Computed
const initials = computed(() => {
  const words = props.fullName.trim().split(/\s+/).filter(Boolean)
  const first = words[0]?.charAt(0) ?? ''
  const last = words.length > 1 ? (words[words.length - 1]?.charAt(0) ?? '') : ''
  return (first + last).toUpperCase()
})

// Watchers
// Focus the h1 when it first appears (route entry, or after loading) so the new page is read
// from the top (B11).
watch(heading, (element, previous) => {
  if (element && !previous) element.focus({ preventScroll: true })
}, { flush: 'post' })

// Functions
function onSignOut() {
  if (props.signingOut) return
  emit('sign-out')
}
</script>
