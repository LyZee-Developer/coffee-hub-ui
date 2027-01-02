<template>
  <ul class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <li v-for="branch in branches" :key="branch.id" :class="[
      'flex flex-col gap-4 rounded-xl bg-default p-5 ring ring-default',
      !branch.active && 'opacity-70'
    ]">
      <div class="flex items-start gap-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <UIcon name="i-lucide-store" class="size-5" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="truncate font-medium text-highlighted">
            {{ branch.name }}
          </p>
          <p class="truncate text-sm text-muted">
            <span class="tabular-nums">{{ branch.code }}</span>
            <template v-if="branch.nameEn">
              · {{ branch.nameEn }}
            </template>
          </p>
        </div>
        <UBadge :color="branch.active ? 'success' : 'neutral'" variant="subtle"
          :label="branch.active ? t('branches.status.active') : t('branches.status.inactive')" class="shrink-0" />
      </div>

      <dl class="flex flex-col gap-2 text-sm">
        <div v-for="fact in factsOf(branch)" :key="fact.label" class="flex items-start gap-2">
          <dt class="flex shrink-0 items-center gap-2 text-muted">
            <UIcon :name="fact.icon" class="size-4" aria-hidden="true" />
            <span class="sr-only">{{ fact.label }}</span>
          </dt>
          <dd class="min-w-0 break-words text-default">
            {{ fact.value ?? EMPTY_VALUE }}
          </dd>
        </div>
      </dl>

      <div class="mt-auto flex items-center justify-between border-t border-default pt-3">
        <span class="text-sm text-muted">
          {{ t('branches.employeeCount', { count: branch.employeeCount }) }}
        </span>
        <BranchRowActions :branch="branch" :busy="busyIds.includes(branch.id)" @edit="emit('edit', branch)"
          @delete="emit('delete', branch)" @restore="emit('restore', branch)" />
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
// Imports
import BranchRowActions from '~/components/branch/BranchRowActions.vue'
import type { BranchResponse } from '~/types/branch'

// Constants
defineProps<{
  branches: BranchResponse[]
  /** Ids of branches whose status is being changed. */
  busyIds: number[]
}>()

const emit = defineEmits<{
  edit: [branch: BranchResponse]
  delete: [branch: BranchResponse]
  restore: [branch: BranchResponse]
}>()

const { t } = useI18n()

/** Shown when the branch has no value for a fact. */
const EMPTY_VALUE = '—'

// Functions
/** The lines shown on a card: city, phone and address, each with its icon. */
function factsOf(branch: BranchResponse) {
  return [
    { label: t('branches.fields.city'), icon: 'i-lucide-map-pin', value: branch.city },
    { label: t('branches.fields.phone'), icon: 'i-lucide-phone', value: formatSavedPhone(branch.phone) },
    { label: t('branches.fields.address'), icon: 'i-lucide-map', value: branch.address }
  ]
}
</script>
