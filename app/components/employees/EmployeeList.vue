<!--
  Employees panel body: table from sm up, stacked list below 640px, plus every state of the list
  (skeleton, refreshing, only-owner empty, no-match, load error, permission denied) and the footer
  with count and pager.
  Presentational: props in, events out. `page` is zero-based, like the API (`PageResponse.page`).
  Spec: docs/features/02-employee-management/ui-spec.md sections 4.1, 5, 6.3, 9, 10.
-->
<template>
  <section
    aria-labelledby="employees-panel-title"
    :aria-busy="isBusy || undefined"
    class="relative overflow-hidden rounded-xl bg-default dark:border dark:border-default"
  >
    <h2
      id="employees-panel-title"
      class="sr-only"
    >
      {{ t('employees.list.panelTitle') }}
    </h2>

    <!-- Refetch: thin indeterminate bar on the panel's top edge, rows stay (5) -->
    <UProgress
      v-if="status === 'refreshing'"
      size="xs"
      class="absolute inset-x-0 top-0 z-10"
      :ui="{ base: 'rounded-none bg-transparent' }"
    />

    <!-- Loading: skeleton in the real shape -->
    <template v-if="status === 'loading'">
      <div
        class="hidden sm:block"
        aria-hidden="true"
      >
        <div class="flex h-9 items-center gap-3 border-b border-default px-4">
          <USkeleton class="h-3 w-16" />
          <USkeleton class="ml-auto h-3 w-10 lg:mr-14" />
          <USkeleton class="h-3 w-12 lg:mr-36" />
          <USkeleton class="mr-36 h-3 w-12" />
        </div>
        <div
          v-for="n in 6"
          :key="n"
          class="flex h-14 items-center gap-3 border-b border-muted px-4 last:border-b-0"
        >
          <USkeleton class="size-8 shrink-0 rounded-full" />
          <div class="min-w-0 flex-1">
            <USkeleton class="h-3.5 w-32 max-w-full" />
            <USkeleton class="mt-1.5 h-3 w-44 max-w-full" />
          </div>
          <USkeleton class="h-3.5 w-16 lg:mr-12" />
          <USkeleton class="h-3.5 w-28 lg:mr-22" />
          <USkeleton class="mr-22 h-3.5 w-20" />
        </div>
      </div>
      <ul
        class="divide-y divide-muted sm:hidden"
        aria-hidden="true"
      >
        <li
          v-for="n in 5"
          :key="n"
          class="flex gap-3 px-4 py-3"
        >
          <USkeleton class="size-10 shrink-0 rounded-full" />
          <div class="min-w-0 flex-1">
            <USkeleton class="h-3.5 w-32 max-w-full" />
            <USkeleton class="mt-2 h-3 w-44 max-w-full" />
            <USkeleton class="mt-2 h-3 w-36 max-w-full" />
            <USkeleton class="mt-2.5 h-3 w-14" />
          </div>
        </li>
      </ul>
    </template>

    <!-- Load error: toolbar stays, the panel explains and offers a retry -->
    <div
      v-else-if="status === 'error'"
      class="p-4"
    >
      <UAlert
        role="alert"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="t('employees.list.loadError')"
        orientation="horizontal"
        :actions="[{ label: t('employees.list.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: () => emit('retry') }]"
        class="motion-safe:animate-fade-in"
        :ui="{ actions: 'max-sm:mt-3 max-sm:w-full max-sm:justify-start' }"
      />
    </div>

    <!-- Permission denied: role changed while the page was open -->
    <UEmpty
      v-else-if="status === 'forbidden'"
      variant="naked"
      :title="t('employees.list.forbiddenTitle')"
      :description="t('employees.list.forbiddenDescription')"
      :ui="emptyUi"
    >
      <template #leading>
        <UIcon
          name="i-lucide-shield-off"
          aria-hidden="true"
          class="size-5 text-muted"
        />
      </template>
      <template #actions>
        <UButton
          to="/"
          color="neutral"
          variant="soft"
          icon="i-lucide-arrow-left"
          :label="t('employees.list.backHome')"
        />
      </template>
    </UEmpty>

    <!-- No match for the search or filters -->
    <UEmpty
      v-else-if="emptyKind === 'no-match'"
      variant="naked"
      :title="t('employees.list.noMatchTitle')"
      :description="t('employees.list.noMatchDescription')"
      :ui="emptyUi"
    >
      <template #leading>
        <UIcon
          name="i-lucide-search-x"
          aria-hidden="true"
          class="size-5 text-muted"
        />
      </template>
      <template #actions>
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          :label="t('employees.list.clearFilters')"
          @click="emit('clear-filters')"
        />
      </template>
    </UEmpty>

    <!-- Rows (ready / refreshing) -->
    <template v-else>
      <div :class="['motion-safe:transition-opacity', status === 'refreshing' && 'opacity-60']">
        <!-- Table: sm and up -->
        <UTable
          :data="employees"
          :columns="columns"
          :meta="tableMeta"
          :caption="t('employees.list.caption')"
          class="hidden sm:block"
          :ui="tableUi"
        >
          <template #actions-header>
            <span class="sr-only">{{ t('employees.list.columns.actions') }}</span>
          </template>

          <template #employee-cell="{ row }">
            <div class="flex min-w-0 items-center gap-3">
              <UAvatar
                :text="personInitials(row.original.fullName)"
                size="md"
                aria-hidden="true"
                :ui="avatarUi"
              />
              <div class="min-w-0">
                <div class="flex min-w-0 items-center gap-2">
                  <button
                    type="button"
                    :class="nameButtonClass"
                    @click="emit('edit', row.original.id)"
                  >
                    <span class="sr-only">{{ t('employees.list.edit') }} </span>{{ row.original.fullName }}
                  </button>
                  <UBadge
                    v-if="row.original.id === currentEmployeeId"
                    color="neutral"
                    variant="soft"
                    :label="t('employees.list.you')"
                    class="shrink-0"
                  />
                </div>
                <p
                  :title="row.original.email"
                  class="truncate text-caption text-muted"
                >
                  {{ row.original.email }}
                </p>
              </div>
            </div>
          </template>

          <template #role-cell="{ row }">
            {{ t(EMPLOYEE_ROLE_LABELS[row.original.role]) }}
          </template>

          <template #branches-cell="{ row }">
            <span
              v-if="row.original.role === 'OWNER'"
              class="text-muted"
            >{{ t('employees.list.allBranches') }}</span>
            <span
              v-else-if="row.original.branches.length === 0"
              class="text-muted"
            >{{ t('employees.list.noBranches') }}</span>
            <UTooltip
              v-else
              :text="branchNames(row.original).join(', ')"
              :disabled="row.original.branches.length < 2"
            >
              <span class="flex min-w-0 items-center gap-1.5">
                <span
                  aria-hidden="true"
                  class="hidden min-w-0 truncate lg:inline"
                >{{ branchSummary(row.original, 2).text }}</span>
                <span
                  aria-hidden="true"
                  class="min-w-0 truncate lg:hidden"
                >{{ branchSummary(row.original, 1).text }}</span>
                <UBadge
                  v-if="branchSummary(row.original, 2).more"
                  aria-hidden="true"
                  color="neutral"
                  variant="soft"
                  :label="`+${branchSummary(row.original, 2).more}`"
                  class="hidden shrink-0 tabular-nums lg:inline-flex"
                />
                <UBadge
                  v-if="branchSummary(row.original, 1).more"
                  aria-hidden="true"
                  color="neutral"
                  variant="soft"
                  :label="`+${branchSummary(row.original, 1).more}`"
                  class="shrink-0 tabular-nums lg:hidden"
                />
                <span class="sr-only">{{ t('employees.list.branchesLabel', { names: branchNames(row.original).join(', ') }) }}</span>
              </span>
            </UTooltip>
          </template>

          <template #status-cell="{ row }">
            <EmployeeStatusChips
              :active="row.original.active"
              :login="row.original.login"
            />
          </template>

          <template #actions-cell="{ row }">
            <div
              class="flex justify-end"
              :aria-busy="busyIds.includes(row.original.id) || undefined"
            >
              <EmployeeActionsMenu
                :employee="row.original"
                :is-self="row.original.id === currentEmployeeId"
                :busy="busyIds.includes(row.original.id)"
                @edit="emit('edit', row.original.id)"
                @action="action => emit('action', { id: row.original.id, action })"
              />
            </div>
          </template>
        </UTable>

        <!-- Stacked list: below 640px -->
        <ul
          role="list"
          :aria-label="t('employees.list.caption')"
          class="divide-y divide-muted sm:hidden"
        >
          <li
            v-for="employee in employees"
            :key="employee.id"
            :aria-busy="busyIds.includes(employee.id) || undefined"
            :class="['group/row flex gap-3 px-4 py-3', busyIds.includes(employee.id) && 'opacity-50']"
          >
            <UAvatar
              :text="personInitials(employee.fullName)"
              size="lg"
              aria-hidden="true"
              :ui="avatarUi"
            />
            <div class="min-w-0 flex-1">
              <div class="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  :class="nameButtonClass"
                  @click="emit('edit', employee.id)"
                >
                  <span class="sr-only">{{ t('employees.list.edit') }} </span>{{ employee.fullName }}
                </button>
                <UBadge
                  v-if="employee.id === currentEmployeeId"
                  color="neutral"
                  variant="soft"
                  :label="t('employees.list.you')"
                  class="shrink-0"
                />
              </div>
              <p
                :title="employee.email"
                class="truncate text-caption text-muted"
              >
                {{ employee.email }}
              </p>
              <p class="mt-0.5 truncate text-caption text-muted">
                {{ t(EMPLOYEE_ROLE_LABELS[employee.role]) }}<span aria-hidden="true"> · {{ mobileBranchText(employee) }}</span>
                <span class="sr-only">, {{ mobileBranchesSpokenText(employee) }}</span>
              </p>
              <EmployeeStatusChips
                :active="employee.active"
                :login="employee.login"
                class="mt-2"
              />
            </div>
            <div class="-mr-1.5 -mt-1.5 shrink-0">
              <EmployeeActionsMenu
                :employee="employee"
                :is-self="employee.id === currentEmployeeId"
                :busy="busyIds.includes(employee.id)"
                size="lg"
                @edit="emit('edit', employee.id)"
                @action="action => emit('action', { id: employee.id, action })"
              />
            </div>
          </li>
        </ul>
      </div>

      <!-- Only the owner exists: their row stays, the next step sits under it -->
      <UEmpty
        v-if="emptyKind === 'only-owner'"
        variant="naked"
        :title="t('employees.list.onlyOwnerTitle')"
        :description="t('employees.list.onlyOwnerDescription')"
        :ui="{ ...emptyUi, root: `${emptyUi.root} border-t border-muted` }"
      >
        <template #leading>
          <UIcon
            name="i-lucide-users"
            aria-hidden="true"
            class="size-5 text-muted"
          />
        </template>
        <template #actions>
          <UButton
            type="button"
            color="primary"
            icon="i-lucide-user-plus"
            :label="t('employees.list.addEmployee')"
            @click="emit('add')"
          />
        </template>
      </UEmpty>

      <!-- Footer: count and pager -->
      <div
        v-else-if="employees.length > 0"
        class="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-default px-4 py-2"
      >
        <p class="text-caption text-muted tabular-nums">
          {{ countText }}
        </p>

        <template v-if="totalPages > 1">
          <UPagination
            :page="page + 1"
            :total="totalElements"
            :items-per-page="size"
            :sibling-count="1"
            :show-edges="false"
            :disabled="status === 'refreshing'"
            color="neutral"
            variant="ghost"
            active-color="neutral"
            active-variant="soft"
            class="hidden sm:block"
            :ui="{ list: 'tabular-nums' }"
            @update:page="value => emit('update:page', value - 1)"
          />
          <div class="flex items-center gap-2 sm:hidden">
            <UButton
              type="button"
              color="neutral"
              variant="ghost"
              size="lg"
              square
              icon="i-lucide-chevron-left"
              :aria-label="t('employees.list.previousPage')"
              :disabled="page === 0 || status === 'refreshing'"
              @click="emit('update:page', page - 1)"
            />
            <span class="text-caption text-muted tabular-nums">{{ t('employees.list.pageOf', { page: page + 1, total: totalPages }) }}</span>
            <UButton
              type="button"
              color="neutral"
              variant="ghost"
              size="lg"
              square
              icon="i-lucide-chevron-right"
              :aria-label="t('employees.list.nextPage')"
              :disabled="page >= totalPages - 1 || status === 'refreshing'"
              @click="emit('update:page', page + 1)"
            />
          </div>
        </template>
      </div>
    </template>

    <p
      class="sr-only"
      aria-live="polite"
    >
      {{ liveStatus }}
    </p>
  </section>
</template>

<script lang="ts">
import type { EmployeeAction } from './EmployeeActionsMenu.vue'

export type EmployeeListStatus = 'loading' | 'ready' | 'refreshing' | 'error' | 'forbidden'
export type EmployeeListEmptyKind = 'only-owner' | 'no-match'

export interface EmployeeActionEvent {
  id: number
  action: EmployeeAction
}
</script>

<script setup lang="ts">
// Imports
import type { TableColumn } from '@nuxt/ui'
import type { TableMeta } from '@tanstack/vue-table'
import type { EmployeeResponse } from '~/types/employee'
import EmployeeActionsMenu from './EmployeeActionsMenu.vue'
import EmployeeStatusChips from './EmployeeStatusChips.vue'

// Constants
const { t } = useI18n()

const props = withDefaults(defineProps<{
  employees?: EmployeeResponse[]
  status?: EmployeeListStatus
  emptyKind?: EmployeeListEmptyKind | null
  currentEmployeeId: number
  busyIds?: number[]
  /** Zero-based, as in the API. */
  page?: number
  size?: number
  totalElements?: number
  totalPages?: number
}>(), {
  employees: () => [],
  status: 'ready',
  emptyKind: null,
  busyIds: () => [],
  page: 0,
  size: 20,
  totalElements: 0,
  totalPages: 0
})

const emit = defineEmits<{
  'edit': [id: number]
  'action': [event: EmployeeActionEvent]
  'update:page': [page: number]
  'retry': []
  'add': []
  'clear-filters': []
}>()

// Widths per ui-spec 4.1 (desktop) and 9 (tablet: Role 96px, Branches 160px).
const columns = computed<TableColumn<EmployeeResponse>[]>(() => [
  { id: 'employee', header: t('employees.list.columns.employee'), meta: { class: { th: 'min-w-60', td: 'min-w-60 max-w-0' } } },
  { id: 'role', header: t('employees.list.columns.role'), meta: { class: { th: 'w-24 lg:w-28', td: 'w-24 lg:w-28' } } },
  { id: 'branches', header: t('employees.list.columns.branches'), meta: { class: { th: 'w-40 lg:w-50', td: 'w-40 max-w-40 lg:w-50 lg:max-w-50' } } },
  { id: 'status', header: t('employees.list.columns.status'), meta: { class: { th: 'w-50', td: 'w-50' } } },
  { id: 'actions', meta: { class: { th: 'w-12', td: 'w-12' } } }
])

// Design system 8.6: 36px header, 44px rows (taller when chips wrap), hairlines, hover bg-muted.
const tableUi = {
  root: 'overflow-x-auto',
  base: 'min-w-full table-fixed',
  th: 'h-9 bg-default px-3 py-0 text-caption font-medium text-muted first:pl-4 last:pr-4',
  separator: 'bg-border',
  tbody: 'divide-y divide-muted',
  td: 'h-11 px-3 py-2 align-middle text-sm whitespace-normal text-default first:pl-4 last:pr-4'
}

const avatarUi = { root: 'bg-canvas ring-1 ring-default dark:bg-elevated', fallback: 'text-caption font-medium text-default' }

const emptyUi = {
  root: 'p-4 py-10 sm:p-6 sm:py-12 lg:p-6 lg:py-12',
  title: 'text-sm font-medium',
  description: 'text-sm text-muted',
  actions: 'mt-1'
}

const nameButtonClass = 'min-w-0 truncate rounded-sm text-left text-sm font-medium text-highlighted underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

// Computed
const isBusy = computed(() => props.status === 'loading' || props.status === 'refreshing')

const tableMeta = computed<TableMeta<EmployeeResponse>>(() => ({
  class: {
    // Body rows only (the header row uses ui.tr): hover tint, and the group the kebab reveal listens to.
    tr: row => ['group/row motion-safe:transition-colors hover:bg-muted', props.busyIds.includes(row.original.id) && 'opacity-50']
      .filter(Boolean)
      .join(' ')
  }
}))

const countText = computed(() => {
  if (props.totalPages <= 1) return t('employees.list.count', props.totalElements)
  const from = props.page * props.size + 1
  const to = Math.min(from + props.employees.length - 1, props.totalElements)
  return t('employees.list.range', { from, to, total: props.totalElements })
})

const liveStatus = computed(() => {
  if (props.status === 'loading') return t('employees.list.loading')
  if (props.status !== 'ready') return ''
  if (props.emptyKind === 'no-match') return t('employees.list.noMatchTitle')
  return t('employees.list.count', props.totalElements)
})

// Functions
function branchNames(employee: EmployeeResponse): string[] {
  return employee.branches.map(branch => branch.name)
}

/** First `visible` names joined, plus how many more ("Riverside, City Centre" + 1). */
function branchSummary(employee: EmployeeResponse, visible: number): { text: string, more: number } {
  const names = branchNames(employee)
  return { text: names.slice(0, visible).join(', '), more: Math.max(0, names.length - visible) }
}

function mobileBranchText(employee: EmployeeResponse): string {
  if (employee.role === 'OWNER') return t('employees.list.allBranches')
  if (employee.branches.length === 0) return t('employees.list.noBranches')
  const { text, more } = branchSummary(employee, 1)
  return more ? `${text} +${more}` : text
}

/** The mobile role and branches line, written out for screen readers (the visible line uses "·" and "+1"). */
function mobileBranchesSpokenText(employee: EmployeeResponse): string {
  if (employee.role === 'OWNER') return t('employees.list.allBranches')
  const names = branchNames(employee).join(', ') || t('employees.list.none')
  return t('employees.list.branchesLabel', { names })
}
</script>
