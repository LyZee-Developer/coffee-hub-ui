<!--
  The bar under every table and list: which rows are shown, how many rows per page, and the page buttons.
  Presentational: the parent passes the page it shows and loads another one when asked.
-->
<template>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex items-center gap-4">
      <p class="text-caption text-muted tabular-nums">
        {{ t('pagination.range', { ...getShownRange(page), total: page.totalElements }) }}
      </p>
      <label class="flex items-center gap-2 text-caption text-muted">
        {{ t('pagination.rowsPerPage') }}
        <USelect
          :model-value="page.size"
          :items="PAGE_SIZE_OPTIONS"
          size="sm"
          :aria-label="t('pagination.rowsPerPage')"
          class="w-18 tabular-nums"
          @update:model-value="emit('changeSize', $event)"
        />
      </label>
    </div>

    <UPagination
      :page="toPageNumber(page.page)"
      :items-per-page="page.size"
      :total="page.totalElements"
      @update:page="emit('changePage', toApiPage($event))"
    />
  </div>
</template>

<script setup lang="ts">
// Imports
import { PAGE_SIZE_OPTIONS } from '~/constant/PaginationConstant'
import type { PageResponse } from '~/types/page'

// Constants
defineProps<{
  /** The page on screen. Its rows are not needed here, only the numbers. */
  page: Omit<PageResponse<unknown>, 'content'>
}>()

const emit = defineEmits<{
  /** The page to show, counted from 0 like the API. */
  changePage: [page: number]
  changeSize: [size: number]
}>()

const { t } = useI18n()
</script>
