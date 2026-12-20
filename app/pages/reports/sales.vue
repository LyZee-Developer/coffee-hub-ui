<!-- /reports/sales: card on the Reports page. Placeholder until the report is built (see AppComingSoon). -->
<template>
  <AppComingSoon :title="t('reports.sales.title')" icon="i-lucide-file-chart-column" back-to="/reports"
    :back-label="t('reports.backToReports')" />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('reports.sales.title') }) })
</script>
