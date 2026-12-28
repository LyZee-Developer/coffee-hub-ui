<!--
  /settings/roles (role-api-requests.md): the café's roles; add one and choose what each may do.
  ADMIN only later on; role checks are paused (owner's choice 2026-12-20), so the page has no guard yet.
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
        {{ t('roles.page.title') }}
      </h1>
      <p class="mt-1 text-sm text-muted">
        {{ t('roles.page.subtitle') }}
      </p>
    </div>

    <RoleManager />
  </main>
</template>

<script setup lang="ts">
// Imports
import RoleManager from '~/components/role/RoleManager.vue'

// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('roles.page.title') }) })
</script>
