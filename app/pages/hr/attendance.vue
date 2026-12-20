<template>
  <AppComingSoon
    :title="t('hr.attendance.title')"
    icon="i-lucide-calendar-check"
    back-to="/hr"
    :back-label="t('hr.backToHr')"
  />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('hr.attendance.title') }) })
</script>
