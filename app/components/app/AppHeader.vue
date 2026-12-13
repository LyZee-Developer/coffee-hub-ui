<template>
  <UDashboardNavbar :ui="{ root: 'bg-default' }">
    <template #left>
      <UButton
        v-if="canSwitchShop"
        to="/select-shop"
        color="neutral"
        variant="ghost"
        icon="i-lucide-store"
        trailing-icon="i-lucide-chevrons-up-down"
        :label="shopName || t('header.chooseShop')"
        :aria-label="shopName ? t('header.currentShopSwitch', { name: shopName }) : t('header.chooseShop')"
      />
      <span
        v-else-if="auth.currentShop"
        class="flex items-center gap-2 text-sm text-toned"
      >
        <UIcon
          name="i-lucide-store"
          class="size-4"
        />
        {{ shopName }}
      </span>
    </template>

    <template #right>
      <AppLanguageSwitch />

      <UColorModeButton />

      <UDropdownMenu
        v-if="auth.session"
        :items="profileMenuItems"
        :content="{ align: 'end' }"
      >
        <UButton
          color="neutral"
          variant="ghost"
          square
          :aria-label="t('header.openProfileMenu')"
        >
          <UAvatar
            :alt="auth.session.employee.fullName"
            size="sm"
          />
        </UButton>
      </UDropdownMenu>
    </template>
  </UDashboardNavbar>
</template>

<script setup lang="ts">
// Imports
import type { DropdownMenuItem } from '@nuxt/ui'
import { useAuthStore } from '~/store/auth'

// Constants
const { t } = useI18n()
const auth = useAuthStore()

// Refs
const signingOut = ref(false)

// Computed
const shopName = computed(() => auth.currentShop?.name ?? '')

/** Switching only makes sense with more than one shop (same rule as the home page). */
const canSwitchShop = computed(() => (auth.session?.shops.length ?? 0) > 1)

const profileMenuItems = computed<DropdownMenuItem[][]>(() => {
  const employee = auth.session?.employee
  const accountItems: DropdownMenuItem[] = [
    {
      label: employee?.fullName,
      description: joinNonBlank([employee?.email, employee ? t(EMPLOYEE_ROLE_LABELS[employee.role]) : ''], ' · '),
      type: 'label'
    }
  ]
  const actionItems: DropdownMenuItem[] = []
  if (canSwitchShop.value) {
    actionItems.push({ label: t('header.switchShop'), icon: 'i-lucide-store', to: '/select-shop' })
  }
  actionItems.push({ label: t('common.signOut'), icon: 'i-lucide-log-out', disabled: signingOut.value, onSelect: onSignOut })
  return [accountItems, actionItems]
})

// Functions
async function onSignOut() {
  signingOut.value = true
  // logout() always clears the local session, even when the request fails.
  await auth.logout()
  await navigateTo('/login', { replace: true })
}
</script>
