<!-- /orders: placeholder until the Orders feature is built (see AppComingSoon). -->
<template>
  <AppComingSoon
    :title="t('nav.orders')"
    icon="i-lucide-receipt"
  />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('nav.orders') }) })
</script>
