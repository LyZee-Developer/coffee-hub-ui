<!--
  /settings/permissions (permission-api-design.md, APPROVED 2026-12-24), two tabs:
  - Permissions: create and manage what can be done in the app, as a tree;
  - Roles: tick what each role may do.
  ADMIN only in the contract; role checks are paused (owner's choice 2026-12-20), so the page has no guard yet.
-->
<template>
  <main class="mx-auto flex w-full max-w-4xl flex-col gap-6 py-2 sm:py-6">
    <div>
      <UButton
        to="/settings"
        color="neutral"
        variant="ghost"
        icon="i-lucide-arrow-left"
        :label="t('settings.backToSettings')"
        class="-ms-2.5"
      />
      <h1 class="mt-2 text-2xl font-medium text-highlighted">
        {{ t('permissions.page.title') }}
      </h1>
      <p class="mt-1 text-sm text-muted">
        {{ t('permissions.page.subtitle') }}
      </p>
    </div>

    <!-- Both tabs stay in memory, so looking at the other one does not lose unsaved ticks. -->
    <UTabs
      :items="tabs"
      :unmount-on-hide="false"
      variant="link"
      :ui="{ content: 'pt-4' }"
    >
      <template #permissions>
        <PermissionManager />
      </template>
      <template #roles>
        <RolePermissionEditor />
      </template>
    </UTabs>
  </main>
</template>

<script setup lang="ts">
// Imports
import PermissionManager from '~/components/permission/PermissionManager.vue'
import RolePermissionEditor from '~/components/permission/RolePermissionEditor.vue'

// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('permissions.page.title') }) })

// Computed
const tabs = computed(() => [
  { label: t('permissions.page.tabPermissions'), icon: 'i-lucide-shield-check', slot: 'permissions' as const },
  { label: t('permissions.page.tabRoles'), icon: 'i-lucide-users', slot: 'roles' as const }
])
</script>
