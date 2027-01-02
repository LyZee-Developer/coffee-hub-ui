<!--
  The branch list as a table (design system 8.6). One row per branch with its row actions at the end.
  Presentational: the page passes the branches and handles the emitted actions.
-->
<template>
  <UTable
    :data="branches"
    :columns="columns"
    :ui="{
      root: 'rounded-xl bg-default ring ring-default',
      th: 'text-caption font-medium text-muted',
      td: 'text-sm text-default'
    }"
  >
    <template #code-cell="{ row }">
      <span class="font-medium text-highlighted tabular-nums">{{ row.original.code }}</span>
    </template>

    <template #name-cell="{ row }">
      <div class="min-w-0 max-w-64">
        <p class="truncate font-medium text-highlighted">
          {{ row.original.name }}
        </p>
        <p
          v-if="row.original.nameEn"
          class="truncate text-caption text-muted"
        >
          {{ row.original.nameEn }}
        </p>
      </div>
    </template>

    <template #city-cell="{ row }">
      {{ row.original.city ?? EMPTY_VALUE }}
    </template>

    <template #phone-cell="{ row }">
      <span class="tabular-nums">{{ formatSavedPhone(row.original.phone) ?? EMPTY_VALUE }}</span>
    </template>

    <template #address-cell="{ row }">
      <p
        class="max-w-56 truncate"
        :title="row.original.address ?? undefined"
      >
        {{ row.original.address ?? EMPTY_VALUE }}
      </p>
    </template>

    <template #employeeCount-cell="{ row }">
      <span class="block text-right tabular-nums">{{ row.original.employeeCount }}</span>
    </template>

    <template #active-cell="{ row }">
      <UBadge
        :color="row.original.active ? 'success' : 'neutral'"
        variant="subtle"
        :label="row.original.active ? t('branches.status.active') : t('branches.status.inactive')"
      />
    </template>

    <template #actions-cell="{ row }">
      <BranchRowActions
        :branch="row.original"
        :busy="busyIds.includes(row.original.id)"
        @edit="emit('edit', row.original)"
        @delete="emit('delete', row.original)"
        @restore="emit('restore', row.original)"
      />
    </template>
  </UTable>
</template>

<script setup lang="ts">
// Imports
import type { TableColumn } from '@nuxt/ui'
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

/** Shown in a cell when the branch has no value for it. */
const EMPTY_VALUE = '—'

// Computed
/** Address is long, so it only shows on wide screens (the cards and the edit form always show it). */
const WIDE_SCREEN_ONLY = 'hidden xl:table-cell'
/** Keeps the edit/delete buttons visible at the right edge when the table scrolls sideways. */
const STICKY_RIGHT = 'sticky right-0 bg-default'

// A computed (not a constant) so the headers change as soon as the language changes.
const columns = computed<TableColumn<BranchResponse>[]>(() => [
  { accessorKey: 'code', header: t('branches.fields.code') },
  { accessorKey: 'name', header: t('branches.fields.name') },
  { accessorKey: 'city', header: t('branches.fields.city') },
  { accessorKey: 'phone', header: t('branches.fields.phone') },
  { accessorKey: 'address', header: t('branches.fields.address'), meta: { class: { th: WIDE_SCREEN_ONLY, td: WIDE_SCREEN_ONLY } } },
  { accessorKey: 'employeeCount', header: t('branches.fields.employeeCount'), meta: { class: { th: 'text-right' } } },
  { accessorKey: 'active', header: t('branches.fields.status') },
  {
    id: 'actions',
    header: () => h('span', { class: 'sr-only' }, t('branches.fields.actions')),
    meta: { class: { th: STICKY_RIGHT, td: STICKY_RIGHT } }
  }
])
</script>
