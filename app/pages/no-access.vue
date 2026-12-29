<!--
  /no-access: the route guard (middleware/auth.global.ts) sends people here when they open a page
  they have no permission for, e.g. by typing its address.
-->
<template>
  <main class="mx-auto w-full max-w-[1080px] py-2 sm:py-6">
    <UEmpty
      icon="i-lucide-lock"
      :title="t('noAccess.title')"
      :description="t('noAccess.description')"
      :actions="[{ label: t('common.backToHome'), to: '/', color: 'neutral', variant: 'soft', icon: 'i-lucide-house' }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />
  </main>
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('noAccess.title') }) })
</script>
