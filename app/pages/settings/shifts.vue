<template>
  <AppComingSoon
    :title="t('settings.shifts.title')"
    icon="i-lucide-clock"
    back-to="/settings"
    :back-label="t('settings.backToSettings')"
  />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('settings.shifts.title') }) })
</script>
