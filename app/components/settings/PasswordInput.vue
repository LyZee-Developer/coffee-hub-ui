<!--
  A password box with a show / hide eye button. Use it inside a UFormField (the field gives it its id and label).
-->
<template>
  <UInput
    v-model="password"
    :type="isVisible ? 'text' : 'password'"
    :placeholder="placeholder"
    :autocomplete="autocomplete"
    :disabled="disabled"
    class="w-full"
    :ui="{ trailing: 'pe-1' }"
  >
    <template #trailing>
      <UButton
        type="button"
        color="neutral"
        variant="link"
        size="sm"
        square
        :icon="isVisible ? 'i-lucide-eye-off' : 'i-lucide-eye'"
        :aria-label="isVisible ? t('settings.password.hide') : t('settings.password.show')"
        :aria-pressed="isVisible"
        :disabled="disabled"
        class="text-muted hover:text-default"
        @click="isVisible = !isVisible"
      />
    </template>
  </UInput>
</template>

<script setup lang="ts">
// Constants
defineProps<{
  placeholder?: string
  /** 'current-password' for the old one, 'new-password' for a new one, 'off' for a word password managers must not fill. */
  autocomplete: 'current-password' | 'new-password' | 'off'
  disabled?: boolean
}>()

const password = defineModel<string>({ required: true })

const { t } = useI18n()

// Refs
const isVisible = ref(false)
</script>
