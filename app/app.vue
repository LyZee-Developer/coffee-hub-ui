<template>
  <UApp :locale="uiLocale">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>

<script setup lang="ts">
// Imports
import { en, km } from '@nuxt/ui/locale'

// Constants
const { locale } = useI18n()

// <html lang> follows the chosen language, so screen readers and the browser use the right voice/font rules.
useHead({ htmlAttrs: { lang: locale } })

// Computed
/** Nuxt UI's own texts (close buttons, "No data", date pickers...) in the same language as ours. */
const uiLocale = computed(() => (locale.value === 'en' ? en : km))
</script>
