<template>
  <main class="mx-auto flex w-full max-w-6xl flex-col gap-6 py-2 sm:py-6">
    <div>
      <UButton to="/settings" color="neutral" variant="ghost" icon="i-lucide-arrow-left"
        :label="t('settings.backToSettings')" class="-ms-2.5" />
      <h1 class="mt-2 text-2xl font-medium text-highlighted">
        {{ t('businessSettings.page.title') }}
      </h1>
      <p class="mt-1 text-sm text-muted">
        {{ t('businessSettings.page.subtitle') }}
      </p>
    </div>

    <BusinessSettingsManager />
  </main>
</template>

<script setup lang="ts">
// Imports
import BusinessSettingsManager from '~/components/business/BusinessSettingsManager.vue'

// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('businessSettings.page.title') }) })
</script>
