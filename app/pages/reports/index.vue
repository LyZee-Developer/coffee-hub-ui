<!--
  /reports: the Reports menu page. Shows one card per report this role may open (reportSections in
  utils/NavigationUtils.ts): the owner sees Employee Report and Sale Report, other roles only Sale Report.
-->
<template>
  <main class="mx-auto flex w-full max-w-[1080px] flex-col gap-6 py-2 sm:py-6">
    <div>
      <h1 class="text-2xl font-medium text-highlighted">
        {{ t('nav.reports') }}
      </h1>
      <p class="mt-1 text-sm text-muted">
        {{ t('reports.subtitle') }}
      </p>
    </div>

    <ul class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="card in cards" :key="card.to">
        <AppLinkCard :to="card.to" :icon="card.icon" :label="card.label" :description="card.description" :locked="card.locked" />
      </li>
    </ul>
  </main>
</template>

<script setup lang="ts">
// Imports
import { useAuthStore } from '~/store/auth'

// Constants
const { t } = useI18n()
const auth = useAuthStore()

useHead({ title: () => t('pageTitle', { page: t('nav.reports') }) })

// Computed
const cards = computed(() => reportSections(auth.session?.employee.role?.code).map(section => ({
  to: section.to,
  icon: section.icon,
  label: t(section.labelKey),
  description: t(section.descriptionKey),
  locked: isLinkLocked(section, auth.permissions)
})))
</script>
