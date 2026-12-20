<!-- /menu: card on the Product page (/products); placeholder until the Menu feature is built (see AppComingSoon). -->
<template>
  <AppComingSoon
    :title="t('nav.menu')"
    icon="i-lucide-coffee"
    back-to="/products"
    :back-label="t('product.backToProduct')"
  />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('nav.menu') }) })
</script>
