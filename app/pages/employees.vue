<!-- /employees: owner only (route guard). Placeholder until employee management is rebuilt on the Organisation tables (see AppComingSoon). -->
<template>
  <AppComingSoon
    :title="t('nav.employees')"
    icon="i-lucide-users"
    back-to="/hr"
    :back-label="t('hr.backToHr')"
  />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('nav.employees') }) })
</script>
