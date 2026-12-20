<!--
  Find employees: search, role / branch / status filters and the sort select.
  From sm up the filters apply live. Below 640px they move into a "Filters" bottom sheet and apply on
  "Show results" (fewer requests on a flaky connection); sort stays outside the sheet.
  Presentational: v-model style props and `update:*` events. Debouncing the search is the parent's job.
  Spec: docs/features/02-employee-management/ui-spec.md sections 4.1, 4.1.3, 6.4, 9.
-->
<template>
  <div
    role="search"
    :aria-label="t('employees.toolbar.find')"
    class="flex flex-wrap items-center gap-2"
  >
    <!-- Search: full row on mobile and tablet, 280px on desktop -->
    <div class="w-full lg:w-70">
      <label
        :for="searchId"
        class="sr-only"
      >{{ t('employees.toolbar.searchLabel') }}</label>
      <UInput
        :id="searchId"
        :model-value="search"
        type="search"
        variant="none"
        :placeholder="t('employees.toolbar.searchPlaceholder')"
        autocomplete="off"
        spellcheck="false"
        :disabled="disabled"
        class="w-full"
        :ui="{ base: `${onCanvasClass} pe-9 max-sm:h-9 max-sm:text-base [&::-webkit-search-cancel-button]:hidden`, trailing: 'pe-1' }"
        @update:model-value="value => emit('update:search', String(value ?? ''))"
        @keydown.esc="onSearchEscape"
      >
        <template #trailing>
          <UButton
            v-if="search"
            type="button"
            color="neutral"
            variant="ghost"
            size="sm"
            square
            icon="i-lucide-x"
            :aria-label="t('employees.toolbar.clearSearch')"
            :disabled="disabled"
            class="text-muted hover:bg-elevated hover:text-default"
            @click="emit('update:search', '')"
          />
          <UIcon
            v-else
            name="i-lucide-search"
            aria-hidden="true"
            class="mx-1.5 size-4 text-dimmed"
          />
        </template>
      </UInput>
    </div>

    <!-- Filters inline: sm and up -->
    <div class="hidden flex-wrap items-center gap-2 sm:flex">
      <USelectMenu
        v-for="filter in inlineFilters"
        :key="filter.key"
        :model-value="filter.value"
        :items="filter.items"
        value-key="value"
        :search-input="false"
        variant="none"
        :aria-label="filter.label"
        :disabled="disabled"
        :class="['min-w-36', filter.key === 'branch' && 'max-w-56']"
        :ui="selectUi"
        @update:model-value="value => onFilterChange(filter.key, value)"
      >
        <template #default="{ item }">
          <span class="truncate">
            <span class="text-muted">{{ filter.label }}:</span>
            {{ triggerLabel(item) }}
          </span>
        </template>
      </USelectMenu>
    </div>

    <!-- Filters button: mobile only -->
    <UButton
      type="button"
      color="neutral"
      variant="soft"
      size="lg"
      icon="i-lucide-sliders-horizontal"
      :disabled="disabled"
      :aria-label="activeFilterCount ? t('employees.toolbar.filtersActive', { count: activeFilterCount }) : t('employees.toolbar.filters')"
      class="bg-default hover:bg-elevated sm:hidden"
      @click="openSheet"
    >
      {{ t('employees.toolbar.filters') }}
      <span
        v-if="activeFilterCount"
        aria-hidden="true"
        class="inline-flex min-w-5 items-center justify-center rounded-sm bg-accented px-1 text-caption font-medium text-default tabular-nums"
      >{{ activeFilterCount }}</span>
    </UButton>

    <!-- Sort: always outside the sheet -->
    <USelectMenu
      :model-value="sort"
      :items="sortItems"
      value-key="value"
      :search-input="false"
      variant="none"
      :aria-label="t('employees.toolbar.sortBy')"
      :disabled="disabled"
      :content="{ align: 'end' }"
      class="ml-auto min-w-0 sm:min-w-44"
      :ui="{ ...selectUi, base: `${selectUi.base} max-sm:h-9`, content: 'min-w-44' }"
      @update:model-value="value => emit('update:sort', value as EmployeeSort)"
    >
      <template #default="{ item }">
        <span class="truncate">
          <span class="text-muted"><span class="sm:hidden">{{ t('employees.toolbar.sortShort') }}:</span><span class="hidden sm:inline">{{ t('employees.toolbar.sortBy') }}:</span></span>
          {{ triggerLabel(item) }}
        </span>
      </template>
    </USelectMenu>

    <!-- Mobile filters sheet -->
    <USlideover
      v-model:open="sheetOpen"
      side="bottom"
      :title="t('employees.toolbar.filters')"
      :ui="{
        content: 'max-h-[85dvh] rounded-t-xl',
        body: 'flex flex-col gap-4'
      }"
    >
      <template #body>
        <UFormField
          v-for="filter in sheetFilters"
          :key="filter.key"
          :label="filter.label"
        >
          <USelectMenu
            :model-value="filter.value"
            :items="filter.items"
            value-key="value"
            :search-input="false"
            variant="soft"
            size="lg"
            class="w-full"
            :ui="{ base: 'text-base' }"
            @update:model-value="value => onDraftChange(filter.key, value)"
          />
        </UFormField>
      </template>

      <template #footer>
        <div class="flex w-full gap-2">
          <UButton
            type="button"
            color="neutral"
            variant="ghost"
            size="lg"
            :label="t('employees.toolbar.clearAll')"
            class="flex-1 justify-center"
            @click="onClearAll"
          />
          <UButton
            type="button"
            color="primary"
            size="lg"
            :label="t('employees.toolbar.showResults')"
            class="flex-1 justify-center text-base"
            @click="onShowResults"
          />
        </div>
      </template>
    </USlideover>
  </div>
</template>

<script lang="ts">
import type { EmployeeRole } from '~/types/auth'
import type { EmployeeListQuery, EmployeeStatus } from '~/types/employee'

export type EmployeeRoleFilter = 'ALL' | EmployeeRole
export type EmployeeStatusFilter = 'ALL' | EmployeeStatus
export type EmployeeSort = NonNullable<EmployeeListQuery['sort']>

/** Default sort (contract 3.2): name A-Z. */
export const DEFAULT_EMPLOYEE_SORT: EmployeeSort = 'fullName,asc'
</script>

<script setup lang="ts">
// Imports
import type { BranchSummary } from '~/types/branch'

// Constants
const { t } = useI18n()

type FilterKey = 'role' | 'branch' | 'status'
type FilterValue = string | number

interface FilterItem {
  label: string
  value: FilterValue
}

interface FilterView {
  key: FilterKey
  label: string
  value: FilterValue
  items: FilterItem[]
}

interface Draft {
  role: EmployeeRoleFilter
  branchId: number | null
  status: EmployeeStatusFilter
}

const props = withDefaults(defineProps<{
  search: string
  role: EmployeeRoleFilter
  branchId: number | null
  status: EmployeeStatusFilter
  sort: EmployeeSort
  branches: BranchSummary[]
  activeFilterCount: number
  disabled?: boolean
}>(), {
  disabled: false
})

const emit = defineEmits<{
  'update:search': [value: string]
  'update:role': [value: EmployeeRoleFilter]
  'update:branchId': [value: number | null]
  'update:status': [value: EmployeeStatusFilter]
  'update:sort': [value: EmployeeSort]
  'clear': []
}>()

// "All branches" needs a value a select can hold; it maps to branchId null.
const ALL_BRANCHES = 'ALL'

// On-canvas recipe (design system 8.2/8.3): white fill on the grey canvas, no outline, 32px, brand focus ring.
const onCanvasClass = 'h-8 rounded-md bg-default text-sm text-default placeholder:text-dimmed focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary disabled:opacity-50'

const selectUi = {
  base: `${onCanvasClass} hover:bg-default data-[state=open]:ring-2 data-[state=open]:ring-inset data-[state=open]:ring-primary`,
  trailingIcon: 'text-muted',
  content: 'min-w-40'
}

const searchId = useId()

// Refs
const sheetOpen = ref(false)
const draft = reactive<Draft>({ role: 'ALL', branchId: null, status: 'ALL' })

// Computed
// Item lists are computed (not constants) so their labels follow the language.
const roleItems = computed<FilterItem[]>(() => [
  { label: t('employees.toolbar.allRoles'), value: 'ALL' },
  { label: t(EMPLOYEE_ROLE_LABELS.OWNER), value: 'OWNER' },
  { label: t(EMPLOYEE_ROLE_LABELS.MANAGER), value: 'MANAGER' },
  { label: t(EMPLOYEE_ROLE_LABELS.CASHIER), value: 'CASHIER' }
])

const statusItems = computed<FilterItem[]>(() => [
  { label: t('employees.toolbar.allStatuses'), value: 'ALL' },
  { label: t('employees.status.active'), value: 'ACTIVE' },
  { label: t('employees.status.inactive'), value: 'INACTIVE' }
])

const sortItems = computed<{ label: string, value: EmployeeSort }[]>(() => [
  { label: t('employees.toolbar.sort.nameAsc'), value: 'fullName,asc' },
  { label: t('employees.toolbar.sort.nameDesc'), value: 'fullName,desc' },
  { label: t('employees.toolbar.sort.emailAsc'), value: 'email,asc' },
  { label: t('employees.toolbar.sort.role'), value: 'role,asc' },
  { label: t('employees.toolbar.sort.newest'), value: 'createdAt,desc' },
  { label: t('employees.toolbar.sort.oldest'), value: 'createdAt,asc' }
])

const branchItems = computed<FilterItem[]>(() => [
  { label: t('employees.toolbar.allBranches'), value: ALL_BRANCHES },
  ...[...props.branches].sort((a, b) => a.name.localeCompare(b.name)).map(branch => ({ label: branch.name, value: branch.id }))
])

const inlineFilters = computed<FilterView[]>(() => [
  { key: 'role', label: t('employees.toolbar.role'), value: props.role, items: roleItems.value },
  { key: 'branch', label: t('employees.toolbar.branch'), value: props.branchId ?? ALL_BRANCHES, items: branchItems.value },
  { key: 'status', label: t('employees.toolbar.status'), value: props.status, items: statusItems.value }
])

const sheetFilters = computed<FilterView[]>(() => [
  { key: 'role', label: t('employees.toolbar.role'), value: draft.role, items: roleItems.value },
  { key: 'branch', label: t('employees.toolbar.branch'), value: draft.branchId ?? ALL_BRANCHES, items: branchItems.value },
  { key: 'status', label: t('employees.toolbar.status'), value: draft.status, items: statusItems.value }
])

// Functions
function onSearchEscape(event: KeyboardEvent) {
  // Escape clears a non-empty search (8); an empty one lets Escape do its usual job.
  if (!props.search) return
  event.preventDefault()
  emit('update:search', '')
}

function onFilterChange(key: FilterKey, value: unknown) {
  if (key === 'role') emit('update:role', value as EmployeeRoleFilter)
  else if (key === 'branch') emit('update:branchId', value === ALL_BRANCHES ? null : Number(value))
  else emit('update:status', value as EmployeeStatusFilter)
}

function onDraftChange(key: FilterKey, value: unknown) {
  if (key === 'role') draft.role = value as EmployeeRoleFilter
  else if (key === 'branch') draft.branchId = value === ALL_BRANCHES ? null : Number(value)
  else draft.status = value as EmployeeStatusFilter
}

function openSheet() {
  draft.role = props.role
  draft.branchId = props.branchId
  draft.status = props.status
  sheetOpen.value = true
}

/** Clears role, branch and status in one step and closes the sheet (the search is kept). */
function onClearAll() {
  draft.role = 'ALL'
  draft.branchId = null
  draft.status = 'ALL'
  emit('clear')
  sheetOpen.value = false
}

function onShowResults() {
  // Only changed values are emitted, so an unchanged sheet causes no request.
  if (draft.role !== props.role) emit('update:role', draft.role)
  if (draft.branchId !== props.branchId) emit('update:branchId', draft.branchId)
  if (draft.status !== props.status) emit('update:status', draft.status)
  sheetOpen.value = false
}

/** Trigger text: the value, or "All" for the default option ("Role: All"). */
function triggerLabel(item: unknown): string {
  if (!item || typeof item !== 'object' || !('label' in item)) return t('employees.toolbar.all')
  const { label, value } = item as FilterItem
  return value === 'ALL' ? t('employees.toolbar.all') : label
}
</script>
