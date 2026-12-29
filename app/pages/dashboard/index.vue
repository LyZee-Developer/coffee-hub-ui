<!--
  /dashboard: the Dashboard menu page. Shows one card per dashboard (Employee Dashboard), like the HR page.
  Owner only (route guard in middleware/auth.global.ts). Cards come from DASHBOARD_SECTIONS (constant/NavigationConstant.ts).
-->
<template>
  <main class="mx-auto flex w-full max-w-[1080px] flex-col gap-6 py-2 sm:py-6">
    <div>
      <h1 class="text-2xl font-medium text-highlighted">
        {{ t('nav.dashboard') }}
      </h1>
      <p class="mt-1 text-sm text-muted">
        {{ t('dashboard.subtitle') }}
      </p>
    </div>

    <ul class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li
        v-for="card in cards"
        :key="card.to"
      >
        <AppLinkCard
          :to="card.to"
          :icon="card.icon"
          :label="card.label"
          :description="card.description"
          :locked="card.locked"
        />
      </li>
    </ul>
  </main>
</template>

<script setup lang="ts">
// Imports
import { DASHBOARD_SECTIONS } from '~/constant/NavigationConstant'
import { useAuthStore } from '~/store/auth'

// Constants
const { t } = useI18n()
const auth = useAuthStore()

useHead({ title: () => t('pageTitle', { page: t('nav.dashboard') }) })

// Computed
const cards = computed(() => DASHBOARD_SECTIONS.map(section => ({
  to: section.to,
  icon: section.icon,
  label: t(section.labelKey),
  description: t(section.descriptionKey),
  locked: isLinkLocked(section, auth.permissions)
})))
</script>
