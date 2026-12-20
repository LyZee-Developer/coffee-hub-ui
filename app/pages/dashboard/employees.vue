<template>
  <AppComingSoon
    :title="t('dashboard.employees.title')"
    icon="i-lucide-chart-pie"
    back-to="/dashboard"
    :back-label="t('dashboard.backToDashboard')"
  />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('dashboard.employees.title') }) })
</script>
