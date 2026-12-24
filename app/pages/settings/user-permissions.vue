<!--
  /settings/user-permissions (user-permission-api-design.md, phase 3): give one user extra permissions on top of the role.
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
        {{ t('userPermissions.page.title') }}
      </h1>
      <p class="mt-1 text-sm text-muted">
        {{ t('userPermissions.page.subtitle') }}
      </p>
    </div>

    <UserPermissionManager />
  </main>
</template>

<script setup lang="ts">
// Imports
import UserPermissionManager from '~/components/user-permission/UserPermissionManager.vue'

// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('userPermissions.page.title') }) })
</script>
