<!--
  /categories (Product > Category): groups of products on the menu (docs/features/05-menu, Phase 1).
  List, search, create, edit, and turn off or on ("delete" / "restore"). Rows are never removed.
  Every update or status change asks first with the shared ConfirmModal (owner's choice 2026-12-21); create does not.
  Data path: this page -> store/category -> service/category -> API.
  Open to everyone: the menu document names no permission codes yet.
-->
<template>
  <main class="mx-auto flex w-full max-w-[1080px] flex-col gap-6 py-2 sm:py-6">
    <div>
      <UButton
        to="/products"
        color="neutral"
        variant="ghost"
        icon="i-lucide-arrow-left"
        :label="t('product.backToProduct')"
        class="-ms-2.5"
      />

      <div class="mt-2 flex flex-wrap items-center gap-3">
        <div class="min-w-0 flex-1">
          <h1 class="flex items-center gap-2 text-2xl font-medium text-highlighted">
            {{ t('categories.page.title') }}
            <span
              v-if="categoryStore.list"
              class="inline-flex min-h-6 min-w-6 items-center justify-center rounded-md bg-accented px-1.5 text-caption font-medium text-default tabular-nums"
            >{{ categoryStore.list.totalElements }}</span>
          </h1>
          <p class="mt-1 text-sm text-muted">
            {{ t('categories.page.subtitle') }}
          </p>
        </div>

        <UButton
          type="button"
          color="primary"
          icon="i-lucide-plus"
          :label="t('categories.page.create')"
          @click="openForm('create', null)"
        />
      </div>
    </div>

    <!-- Search and filter -->
    <div
      role="search"
      class="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]"
    >
      <UInput
        v-model="filters.q"
        icon="i-lucide-search"
        type="search"
        :placeholder="t('categories.filters.searchPlaceholder')"
        :aria-label="t('categories.filters.search')"
        class="w-full"
      />
      <USelect
        v-model="filters.status"
        :items="statusFilterItems"
        :aria-label="t('categories.filters.status')"
        class="w-full"
      />
    </div>

    <!-- First load: skeleton in the shape of the list (design system 9) -->
    <div
      v-if="isFirstLoad"
      class="flex flex-col gap-2 rounded-xl bg-default p-4 ring ring-default"
    >
      <USkeleton
        v-for="row in SKELETON_ROWS"
        :key="row"
        class="h-11 w-full"
      />
    </div>

    <UEmpty
      v-else-if="categoryStore.listStatus === 'error'"
      icon="i-lucide-circle-alert"
      :title="t('categories.page.loadFailedTitle')"
      :description="t('categories.page.loadFailedText')"
      :actions="[{ label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: () => categoryStore.loadList() }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <UEmpty
      v-else-if="categoryStore.categories.length === 0 && hasCategoryFilters(categoryStore.filters)"
      icon="i-lucide-search-x"
      :title="t('categories.page.noMatchTitle')"
      :description="t('categories.page.noMatchText')"
      :actions="[{ label: t('categories.filters.clear'), color: 'neutral', variant: 'soft', icon: 'i-lucide-x', onClick: onClearFilters }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <UEmpty
      v-else-if="categoryStore.categories.length === 0"
      icon="i-lucide-shapes"
      :title="t('categories.page.emptyTitle')"
      :description="t('categories.page.emptyText')"
      :actions="[{ label: t('categories.page.create'), color: 'primary', icon: 'i-lucide-plus', onClick: () => openForm('create', null) }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <template v-else>
      <CategoryTable
        :categories="categoryStore.categories"
        :busy-ids="categoryStore.busyIds"
        @edit="category => openForm('edit', category)"
        @delete="category => openConfirm('delete', category)"
        @restore="category => openConfirm('restore', category)"
        @change-status="(category, active) => openConfirm(active ? 'turnOn' : 'turnOff', category)"
      />

      <TablePagination
        v-if="categoryStore.list"
        :page="categoryStore.list"
        @change-page="categoryStore.loadList"
        @change-size="categoryStore.changePageSize"
      />
    </template>

    <CategoryFormModal
      v-model:open="formOpen"
      :mode="formMode"
      :category="editingCategory"
      :saving="formSaving"
      :server-errors="formFieldErrors"
      :banner="formBanner"
      @submit="onFormSubmit"
    />

    <ConfirmModal
      v-model:open="confirmOpen"
      :status="CONFIRM_STATUSES[confirmAction]"
      :title="t(`categories.confirm.${confirmAction}.title`, { name: confirmName })"
      :description="t(`categories.confirm.${confirmAction}.text`)"
      :confirm-label="t(`categories.confirm.${confirmAction}.confirm`)"
      :loading="confirmLoading"
      :error="confirmError"
      @confirm="onConfirm"
    />
  </main>
</template>

<script setup lang="ts">
// Imports
import CategoryFormModal from '~/components/category/CategoryFormModal.vue'
import CategoryTable from '~/components/category/CategoryTable.vue'
import ConfirmModal from '~/components/common/ConfirmModal.vue'
import TablePagination from '~/components/common/TablePagination.vue'
import type { CategoryFieldError, CategoryFormMode } from '~/components/category/CategoryFormModal.vue'
import { CATEGORY_SEARCH_DELAY_MS } from '~/constant/CategoryConstant'
import type { ConfirmStatus } from '~/constant/ConfirmConstant'
import { useCategoryStore } from '~/store/category'
import type { CategoryListFilters, CategoryRequest, CategoryResponse } from '~/types/category'

// Constants
/** What the confirm dialog is asking about. Delete / restore are the row buttons, turnOff / turnOn the switch. */
type ConfirmAction = 'save' | 'delete' | 'restore' | 'turnOff' | 'turnOn'

const { t, locale } = useI18n()
const toast = useToast()
const categoryStore = useCategoryStore()

useHead({ title: () => t('pageTitle', { page: t('categories.page.title') }) })

/** The look of the confirm dialog for each action. Its words are in categories.confirm.<action>. */
const CONFIRM_STATUSES: Record<ConfirmAction, ConfirmStatus> = {
  save: 'info',
  delete: 'error',
  restore: 'success',
  turnOff: 'warning',
  turnOn: 'success'
}

const SKELETON_ROWS = 6
// Design system 8.12: success toasts show for 4s.
const SUCCESS_TOAST_MS = 4000

/** Timer of the search delay. Not reactive: nothing on screen depends on it. */
let filterTimer: ReturnType<typeof setTimeout> | undefined

// Hooks
onMounted(() => {
  void categoryStore.loadList(0)
})

onBeforeUnmount(() => {
  clearTimeout(filterTimer)
})

// Refs
/** What the filter inputs show; sent to the store a moment after the last change. */
const filters = reactive<CategoryListFilters>({ ...categoryStore.filters })

const formOpen = ref(false)
const formMode = ref<CategoryFormMode>('create')
const editingCategory = ref<CategoryResponse | null>(null)
const formSaving = ref(false)
const formFieldErrors = ref<CategoryFieldError[]>([])
const formBanner = ref<string | null>(null)

const confirmOpen = ref(false)
const confirmAction = ref<ConfirmAction>('save')
/** The category the confirm dialog is about. */
const confirmCategory = ref<CategoryResponse | null>(null)
/** The edited values waiting for "Save changes?" to be confirmed. */
const pendingValues = ref<CategoryRequest | null>(null)
const confirmLoading = ref(false)
const confirmError = ref<string | null>(null)

// Computed
/** True until the first answer arrives; later reloads keep the old list on screen. */
const isFirstLoad = computed(() => categoryStore.list === null && categoryStore.listStatus !== 'error')

const confirmName = computed(() => confirmCategory.value ? nameOf(confirmCategory.value) : '')

// The API gives active or turned-off categories, never both, so there is no "All".
const statusFilterItems = computed(() => [
  { value: 'active', label: t('categories.status.active') },
  { value: 'inactive', label: t('categories.status.inactive') }
])

// Watchers
// Wait a moment after the last change (typing a name), then load the first page for the new filters.
watch(filters, () => {
  clearTimeout(filterTimer)
  filterTimer = setTimeout(() => {
    void categoryStore.setFilters(filters)
  }, CATEGORY_SEARCH_DELAY_MS)
})

// Functions
/** Create saves at once; an edit asks "Save changes?" first. */
async function onFormSubmit(values: CategoryRequest) {
  if (formMode.value === 'create') {
    await saveForm(values)
    return
  }
  pendingValues.value = values
  openConfirm('save', editingCategory.value)
}

async function onConfirm() {
  if (confirmAction.value === 'save') {
    await confirmSave()
    return
  }
  const isTurningOn = confirmAction.value === 'restore' || confirmAction.value === 'turnOn'
  await confirmStatusChange(isTurningOn)
}

function onClearFilters() {
  Object.assign(filters, emptyCategoryFilters())
}

/** The edit was confirmed: save it. Problems go back to the form, which is still open under the dialog. */
async function confirmSave() {
  if (!pendingValues.value) return
  confirmLoading.value = true
  await saveForm(pendingValues.value)
  confirmLoading.value = false
  confirmOpen.value = false
}

/** Turns the category off or back on. Problems show inside the dialog. */
async function confirmStatusChange(active: boolean) {
  const category = confirmCategory.value
  if (!category) return
  confirmLoading.value = true
  confirmError.value = null
  try {
    await categoryStore.changeStatus(category.id, active)
    confirmOpen.value = false
    // The row leaves the list, so say where a turned-off one went.
    if (active) showSuccess(t('categories.toast.turnedOn', { name: nameOf(category) }))
    else showSuccess(t('categories.toast.turnedOff', { name: nameOf(category) }), t('categories.toast.turnedOffHelp'))
  } catch (error) {
    confirmError.value = t(categoryStatusErrorKey(toProblem(error)))
  } finally {
    confirmLoading.value = false
  }
}

/** Creates or updates the category. On failure the form stays open and shows what went wrong. */
async function saveForm(values: CategoryRequest) {
  formSaving.value = true
  formBanner.value = null
  formFieldErrors.value = []
  try {
    if (editingCategory.value) {
      await categoryStore.update(editingCategory.value.id, values)
      showSuccess(t('categories.toast.updated'))
    } else {
      const created = await categoryStore.create(values)
      showSuccess(t('categories.toast.created', { name: nameOf(created) }))
    }
    formOpen.value = false
  } catch (error) {
    const keys = categorySaveErrorKeys(toProblem(error))
    formFieldErrors.value = keys.fields.map(field => ({ name: field.name, message: t(field.messageKey) }))
    formBanner.value = keys.bannerKey ? t(keys.bannerKey) : null
  } finally {
    formSaving.value = false
  }
}

function openForm(mode: CategoryFormMode, category: CategoryResponse | null) {
  formMode.value = mode
  editingCategory.value = category
  formFieldErrors.value = []
  formBanner.value = null
  formOpen.value = true
}

function openConfirm(action: ConfirmAction, category: CategoryResponse | null) {
  confirmAction.value = action
  confirmCategory.value = category
  confirmError.value = null
  confirmOpen.value = true
}

function showSuccess(title: string, description?: string) {
  toast.add({ title, description, color: 'success', icon: 'i-lucide-circle-check', duration: SUCCESS_TOAST_MS })
}

/** The category's name in the chosen language (Khmer name when there is no English one). */
function nameOf(category: CategoryResponse): string {
  return pickLocalizedName(category.name, category.nameEn, locale.value)
}
</script>
