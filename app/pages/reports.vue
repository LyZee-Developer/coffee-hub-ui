<!-- /reports: placeholder until the Reports feature is built (see AppComingSoon). -->
<template>
  <AppComingSoon
    :title="t('nav.reports')"
    icon="i-lucide-chart-column"
  />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('nav.reports') }) })
</script>
