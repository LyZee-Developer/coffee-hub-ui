<!-- /orders: card on the Sale page (/sales); placeholder until the Orders feature is built (see AppComingSoon). -->
<template>
  <AppComingSoon
    :title="t('nav.orders')"
    icon="i-lucide-receipt"
    back-to="/sales"
    :back-label="t('sale.backToSale')"
  />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('nav.orders') }) })
</script>
