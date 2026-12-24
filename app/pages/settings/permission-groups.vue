<!--
  /settings/permission-groups (permission-item-api-design.md, built 2026-12-24): put permissions in one main
  permission, so a role that gets the main one gets them all.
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
        {{ t('permissionGroups.page.title') }}
      </h1>
      <p class="mt-1 text-sm text-muted">
        {{ t('permissionGroups.page.subtitle') }}
      </p>
    </div>

    <PermissionGroupManager />
  </main>
</template>

<script setup lang="ts">
// Imports
import PermissionGroupManager from '~/components/permission-group/PermissionGroupManager.vue'

// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('permissionGroups.page.title') }) })
</script>
