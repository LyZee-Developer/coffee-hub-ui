<template>
  <UDashboardGroup unit="rem" storage="local" storage-key="coffee-hub:dashboard">
    <AppSidebar />

    <UDashboardPanel :ui="{ body: 'bg-canvas' }">
      <template #header>
        <AppHeader />
      </template>

      <template #body>
        <!-- Persistent live region so the banner is announced when it appears -->
        <div aria-live="polite">
          <UAlert v-if="auth.loadFailed" role="alert" color="error" variant="subtle" icon="i-lucide-circle-alert"
            :title="t('common.accountLoadFailed')" :actions="loadErrorActions" orientation="horizontal" />
          <UAlert
            v-else-if="auth.permissionsStatus === 'error'"
            role="alert"
            color="error"
            variant="subtle"
            icon="i-lucide-circle-alert"
            :title="t('common.permissionsLoadFailed')"
            :actions="permissionsErrorActions"
            orientation="horizontal"
          />
        </div>

        <slot />
      </template>
    </UDashboardPanel>

    <AppLockedNotice />
  </UDashboardGroup>
</template>

<script setup lang="ts">
// Imports
import type { ButtonProps } from '@nuxt/ui'
import { useAuthStore } from '~/store/auth'

// Constants
const { t } = useI18n()
const auth = useAuthStore()

useHead({ htmlAttrs: { class: 'overflow-hidden' } })

// Refs
const signingOut = ref(false)

// Computed
const loadErrorActions = computed<ButtonProps[]>(() => [
  { label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: onRetry },
  { label: t('common.signOut'), color: 'neutral', variant: 'ghost', icon: 'i-lucide-log-out', loading: signingOut.value, onClick: onSignOut }
])

const permissionsErrorActions = computed<ButtonProps[]>(() => [
  { label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: () => auth.loadPermissions() }
])

// Functions
function onRetry() {
  // A full reload re-runs the route guard, so a restored session also gets its branch check and role pages.
  reloadNuxtApp()
}

async function onSignOut() {
  signingOut.value = true
  // logout() always clears the local session, even when the request fails (server down).
  await auth.logout()
  await navigateTo('/login', { replace: true })
}
</script>
