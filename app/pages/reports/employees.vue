<!-- /reports/employees: card on the Reports page. Owner only (route guard). Placeholder until the report is built (see AppComingSoon). -->
<template>
  <AppComingSoon :title="t('reports.employees.title')" icon="i-lucide-file-user" back-to="/reports"
    :back-label="t('reports.backToReports')" />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('reports.employees.title') }) })
</script>
