<!-- /inventory: card on the Product page (/products); placeholder until the Inventory feature is built (see AppComingSoon). -->
<template>
  <AppComingSoon :title="t('nav.inventory')" icon="i-lucide-package" back-to="/products"
    :back-label="t('product.backToProduct')" />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('nav.inventory') }) })
</script>
