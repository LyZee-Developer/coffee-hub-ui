<template>
  <AppComingSoon
    :title="t('settings.shop.title')"
    icon="i-lucide-store"
    back-to="/settings"
    :back-label="t('settings.backToSettings')"
  />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('settings.shop.title') }) })
</script>
