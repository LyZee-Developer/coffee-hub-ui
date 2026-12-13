<!-- /inventory: placeholder until the Inventory feature is built (see AppComingSoon). -->
<template>
  <AppComingSoon
    :title="t('nav.inventory')"
    icon="i-lucide-package"
  />
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('nav.inventory') }) })
</script>
