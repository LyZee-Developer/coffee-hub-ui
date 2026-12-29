<template>
  <UApp :locale="uiLocale">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>

<script setup lang="ts">
import { en, km } from '@nuxt/ui/locale'

const { locale } = useI18n()

useHead({ htmlAttrs: { lang: locale } })

const uiLocale = computed(() => (locale.value === 'en' ? en : km))
</script>
