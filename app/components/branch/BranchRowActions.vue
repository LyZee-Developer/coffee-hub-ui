<template>
  <div class="flex items-center justify-end gap-1">
    <UTooltip :text="t('branches.actions.edit')">
      <UButton type="button" color="neutral" variant="ghost" size="sm" icon="i-lucide-pencil"
        :aria-label="t('branches.actions.editAria', { name: branchName })" :disabled="busy" @click="emit('edit')" />
    </UTooltip>

    <UTooltip v-if="branch.active" :text="t('branches.actions.delete')">
      <UButton type="button" color="error" variant="ghost" size="sm" icon="i-lucide-trash-2"
        :aria-label="t('branches.actions.deleteAria', { name: branchName })" :loading="busy" @click="emit('delete')" />
    </UTooltip>

    <UTooltip v-else :text="t('branches.actions.restore')">
      <UButton type="button" color="neutral" variant="ghost" size="sm" icon="i-lucide-rotate-ccw"
        :aria-label="t('branches.actions.restoreAria', { name: branchName })" :loading="busy"
        @click="emit('restore')" />
    </UTooltip>
  </div>
</template>

<script setup lang="ts">
// Imports
import type { BranchResponse } from '~/types/branch'

// Constants
const props = defineProps<{
  branch: BranchResponse
  busy: boolean
}>()

const emit = defineEmits<{
  edit: []
  delete: []
  restore: []
}>()

const { t, locale } = useI18n()

const branchName = computed(() => pickLocalizedName(props.branch.name, props.branch.nameEn, locale.value))
</script>
