<template>
  <main class="mx-auto w-full max-w-[1280px]">
    <!-- A page inside a section (e.g. Settings) gets a way back at the top, like settings/display.vue -->
    <UButton
      v-if="isSubPage"
      :to="backTo"
      color="neutral"
      variant="ghost"
      icon="i-lucide-arrow-left"
      :label="backLabel"
      class="-ms-2.5 mb-2"
    />

    <h1 class="text-lg font-medium text-highlighted">
      {{ title }}
    </h1>

    <UEmpty
      :icon="icon"
      :title="t('comingSoon.title', { page: title })"
      :description="t('comingSoon.description')"
      :actions="[{ label: backLabel ?? t('common.backToHome'), to: backTo, color: 'neutral', variant: 'soft', icon: backTo === '/' ? 'i-lucide-house' : 'i-lucide-arrow-left' }]"
      variant="naked"
      class="mt-4 rounded-xl bg-default py-16"
    />
  </main>
</template>

<script setup lang="ts">
// Constants
const props = withDefaults(defineProps<{
  /** Page name, already translated, as in the sidebar, e.g. t('nav.orders'). */
  title: string
  /** The same icon as the page's sidebar item. */
  icon: string
  /** Where the button leads; Home unless the page sits under another one (e.g. Settings). */
  backTo?: string
  /** Button text, already translated. Defaults to "Back to home". */
  backLabel?: string
}>(), {
  backTo: '/',
  backLabel: undefined
})

const { t } = useI18n()

// Computed
/** True when the page sits under another page than Home, e.g. /settings/shifts. */
const isSubPage = computed(() => props.backTo !== '/')
</script>
