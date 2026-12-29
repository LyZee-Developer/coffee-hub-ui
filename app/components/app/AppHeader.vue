<template>
  <!-- left and right take the same width, so the search stays in the middle -->
  <UDashboardNavbar
    :ui="{
      root: 'bg-default',
      left: 'flex-1',
      center: 'hidden w-full max-w-xs md:flex lg:max-w-md',
      right: 'flex-1 justify-end'
    }"
  >
    <template #left>
      <UButton
        v-if="canSwitchBranch"
        to="/select-branch"
        color="neutral"
        variant="ghost"
        icon="i-lucide-store"
        trailing-icon="i-lucide-chevrons-up-down"
        :label="branchName || t('header.chooseBranch')"
        :aria-label="branchName ? t('header.currentBranchSwitch', { name: branchName }) : t('header.chooseBranch')"
      />
      <span
        v-else-if="auth.currentBranch"
        class="flex items-center gap-2 text-sm text-toned"
      >
        <UIcon
          name="i-lucide-store"
          class="size-4"
        />
        {{ branchName }}
      </span>
    </template>

    <AppFeatureSearch />

    <template #right>
      <!-- On a small screen the bar has no room for the box, so an icon opens it in a popup -->
      <UButton
        type="button"
        color="neutral"
        variant="ghost"
        icon="i-lucide-search"
        :aria-label="t('header.searchPlaceholder')"
        class="md:hidden"
        @click="searchOpen = true"
      />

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
            :src="auth.photoUrl"
            :alt="employeeName"
            size="sm"
          />
        </UButton>
      </UDropdownMenu>

      <!-- At the top of the phone (other popups sit at the bottom), so the keyboard doesn't cover the results -->
      <UModal
        v-model:open="searchOpen"
        :title="t('header.searchTitle')"
        :description="t('header.searchHelp')"
        :ui="{ content: 'max-sm:top-0 max-sm:bottom-auto max-sm:rounded-t-none max-sm:rounded-b-xl' }"
      >
        <template #body>
          <AppFeatureSearch
            autofocus
            @opened="searchOpen = false"
          />
        </template>
      </UModal>
    </template>
  </UDashboardNavbar>
</template>

<script setup lang="ts">
// Imports
import type { DropdownMenuItem } from '@nuxt/ui'
import { useAuthStore } from '~/store/auth'

// Constants
const { t, locale } = useI18n()
const auth = useAuthStore()

// Refs
const signingOut = ref(false)
const searchOpen = ref(false)

// Computed
const branchName = computed(() => {
  const branch = auth.currentBranch
  return branch ? pickLocalizedName(branch.name, branch.nameEn, locale.value) : ''
})

const employeeName = computed(() => {
  const employee = auth.session?.employee
  return employee ? pickLocalizedName(employee.fullName, employee.fullNameEn, locale.value) : ''
})

/** Switching only makes sense with more than one branch (same rule as the home page). */
const canSwitchBranch = computed(() => (auth.session?.branches.length ?? 0) > 1)

const profileMenuItems = computed<DropdownMenuItem[][]>(() => {
  const employee = auth.session?.employee
  const accountItems: DropdownMenuItem[] = [
    {
      label: employeeName.value,
      description: joinNonBlank([employee?.username, employee?.role ? pickLocalizedName(employee.role.name, employee.role.nameEn, locale.value) : ''], ' · '),
      type: 'label'
    }
  ]
  const actionItems: DropdownMenuItem[] = []
  if (canSwitchBranch.value) {
    actionItems.push({ label: t('header.switchBranch'), icon: 'i-lucide-store', to: '/select-branch' })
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
