<template>
  <AppComingSoon
    :title="t('settings.password.title')"
    icon="i-lucide-key-round"
    back-to="/settings"
    :back-label="t('settings.backToSettings')"
  />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('settings.password.title') }) })
</script>
