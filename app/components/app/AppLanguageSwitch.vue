<template>
  <UDropdownMenu
    :items="languageItems"
    :content="{ align: 'end' }"
  >
    <UButton
      color="neutral"
      variant="ghost"
      icon="i-lucide-languages"
      :label="currentName"
      :aria-label="t('language.change')"
    />
  </UDropdownMenu>
</template>

<script setup lang="ts">
// Imports
import type { DropdownMenuItem } from '@nuxt/ui'

// Constants
const { t } = useI18n()
const { locale, locales, changeLocale } = useAppLocale()

// Computed
const currentName = computed(() => locales.value.find(item => item.code === locale.value)?.name ?? locale.value)

const languageItems = computed<DropdownMenuItem[]>(() => locales.value
  .filter(item => isAppLocale(item.code))
  .map(item => ({
    label: item.name,
    type: 'checkbox' as const,
    checked: item.code === locale.value,
    onSelect: () => changeLocale(item.code as AppLocale)
  })))
</script>
