<!--
  The categories as a table, in menu order. One row per category: its place, names, status switch and buttons.
  Presentational: the page passes the categories and handles the emitted actions.
-->
<template>
  <UTable
    :data="categories"
    :columns="columns"
    :ui="{
      root: 'rounded-xl bg-default ring ring-default',
      th: 'text-caption font-medium text-muted',
      td: 'text-sm text-default'
    }"
  >
    <template #sortOrder-cell="{ row }">
      <span class="text-muted tabular-nums">{{ row.original.sortOrder }}</span>
    </template>

    <template #name-cell="{ row }">
      <div class="min-w-0 max-w-40 sm:max-w-96">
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

    <template #active-cell="{ row }">
      <UTooltip :text="row.original.active ? t('categories.actions.turnOff') : t('categories.actions.turnOn')">
        <!-- A click only asks for the change: the switch moves when it is confirmed and saved. -->
        <USwitch
          :model-value="row.original.active"
          color="success"
          :label="row.original.active ? t('categories.status.active') : t('categories.status.inactive')"
          :loading="busyIds.includes(row.original.id)"
          :aria-label="t('categories.actions.statusAria', { name: nameOf(row.original) })"
          class="w-fit"
          :ui="{ label: 'whitespace-nowrap' }"
          @update:model-value="emit('changeStatus', row.original, !row.original.active)"
        />
      </UTooltip>
    </template>

    <template #actions-cell="{ row }">
      <CategoryRowActions
        :category="row.original"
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
import CategoryRowActions from '~/components/category/CategoryRowActions.vue'
import type { CategoryResponse } from '~/types/category'

// Constants
defineProps<{
  categories: CategoryResponse[]
  /** Ids of categories whose status is being changed. */
  busyIds: number[]
}>()

const emit = defineEmits<{
  edit: [category: CategoryResponse]
  delete: [category: CategoryResponse]
  restore: [category: CategoryResponse]
  /** The status switch was clicked; `active` is the status asked for. */
  changeStatus: [category: CategoryResponse, active: boolean]
}>()

const { t, locale } = useI18n()

/** Keeps the row buttons visible at the right edge when the table scrolls sideways. */
const STICKY_RIGHT = 'sticky right-0 bg-default'

// Computed
// A computed (not a constant) so the headers change as soon as the language changes.
const columns = computed<TableColumn<CategoryResponse>[]>(() => [
  { accessorKey: 'sortOrder', header: t('categories.fields.sortOrder'), meta: { class: { th: 'w-20' } } },
  { accessorKey: 'name', header: t('categories.fields.name') },
  { accessorKey: 'active', header: t('categories.fields.status') },
  {
    id: 'actions',
    header: () => h('span', { class: 'sr-only' }, t('categories.fields.actions')),
    meta: { class: { th: STICKY_RIGHT, td: STICKY_RIGHT } }
  }
])

// Functions
/** The category's name in the chosen language (Khmer name when there is no English one). */
function nameOf(category: CategoryResponse): string {
  return pickLocalizedName(category.name, category.nameEn, locale.value)
}
</script>
