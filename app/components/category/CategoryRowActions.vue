<!--
  The icon buttons on a category row: edit, and delete (turn off) or restore (turn back on).
  It only emits; the page asks for confirmation and does the work.
-->
<template>
  <div class="flex items-center justify-end gap-1">
    <UTooltip :text="t('categories.actions.edit')">
      <UButton
        type="button"
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-pencil"
        :aria-label="t('categories.actions.editAria', { name: categoryName })"
        :disabled="busy"
        @click="emit('edit')"
      />
    </UTooltip>

    <UTooltip
      v-if="category.active"
      :text="t('categories.actions.delete')"
    >
      <UButton
        type="button"
        color="error"
        variant="ghost"
        size="sm"
        icon="i-lucide-trash-2"
        :aria-label="t('categories.actions.deleteAria', { name: categoryName })"
        :loading="busy"
        @click="emit('delete')"
      />
    </UTooltip>

    <UTooltip
      v-else
      :text="t('categories.actions.restore')"
    >
      <UButton
        type="button"
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-rotate-ccw"
        :aria-label="t('categories.actions.restoreAria', { name: categoryName })"
        :loading="busy"
        @click="emit('restore')"
      />
    </UTooltip>
  </div>
</template>

<script setup lang="ts">
// Imports
import type { CategoryResponse } from '~/types/category'

// Constants
const props = defineProps<{
  category: CategoryResponse
  /** True while the status is being saved. */
  busy: boolean
}>()

const emit = defineEmits<{
  edit: []
  delete: []
  restore: []
}>()

const { t, locale } = useI18n()

// Computed
const categoryName = computed(() => pickLocalizedName(props.category.name, props.category.nameEn, locale.value))
</script>
