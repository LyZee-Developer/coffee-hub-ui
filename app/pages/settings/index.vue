<template>
  <main class="mx-auto flex w-full max-w-[1080px] flex-col gap-6 py-2 sm:py-6">
    <div>
      <h1 class="text-2xl font-medium text-highlighted">
        {{ t('nav.settings') }}
      </h1>
      <p class="mt-1 text-sm text-muted">
        {{ t('settings.subtitle') }}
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
        />
      </li>
    </ul>
  </main>
</template>

<script setup lang="ts">
// Imports
import { SETTINGS_SECTIONS } from '~/constant/NavigationConstant'

// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('nav.settings') }) })

// Computed
const cards = computed(() => SETTINGS_SECTIONS.map(section => ({
  to: section.to,
  icon: section.icon,
  label: t(section.labelKey),
  description: t(section.descriptionKey)
})))
</script>
