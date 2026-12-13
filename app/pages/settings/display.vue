<template>
  <main class="mx-auto flex w-full max-w-[720px] flex-col gap-6 py-2 sm:py-6">
    <div>
      <UButton
        to="/settings"
        color="neutral"
        variant="ghost"
        icon="i-lucide-arrow-left"
        :label="t('settings.backToSettings')"
        class="-ms-2.5"
      />
      <h1 class="mt-2 text-2xl font-medium text-highlighted">
        {{ t('settings.display.title') }}
      </h1>
      <p class="mt-1 text-sm text-muted">
        {{ t('settings.display.savedOnDevice') }}
      </p>
    </div>

    <section class="rounded-xl bg-default p-5 ring ring-default sm:p-6">
      <URadioGroup
        v-model="languageChoice"
        :legend="t('settings.display.language')"
        :items="languageItems"
        variant="card"
        orientation="horizontal"
        indicator="hidden"
        :ui="{ legend: 'mb-3 font-medium text-highlighted', fieldset: 'flex-wrap gap-3' }"
      />
    </section>

    <section class="rounded-xl bg-default p-5 ring ring-default sm:p-6">
      <URadioGroup
        v-model="colorMode.preference"
        :legend="t('settings.display.theme')"
        :items="themeItems"
        variant="card"
        orientation="horizontal"
        indicator="hidden"
        :ui="{ legend: 'mb-3 font-medium text-highlighted', fieldset: 'flex-wrap gap-3' }"
      />
    </section>
  </main>
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()
const { locale, locales, changeLocale } = useAppLocale()
const colorMode = useColorMode()

useHead({ title: () => t('pageTitle', { page: t('settings.display.title') }) })

// Computed
/** Each language in its own script, like the header picker. */
const languageItems = computed(() => locales.value.map(item => ({ label: item.name ?? item.code, value: item.code })))

/** Reading gives the current language; choosing one switches and saves it (useAppLocale). */
const languageChoice = computed({
  get: () => locale.value,
  set: (code: string) => {
    if (isAppLocale(code)) void changeLocale(code)
  }
})

const themeItems = computed(() => [
  { label: t('settings.display.light'), value: 'light' },
  { label: t('settings.display.dark'), value: 'dark' },
  { label: t('settings.display.system'), value: 'system' }
])
</script>
