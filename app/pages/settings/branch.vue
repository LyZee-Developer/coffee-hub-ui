<!--
  /settings/branch: the café's branches (Organisation management contract, Phase 2).
  List as a table or as cards, create, edit, "delete" (turn off) and restore (turn back on). Rows are never removed.
  Every update or delete asks first with the shared ConfirmModal (owner's choice 2026-12-21); create does not.
  Data path: this page -> store/branch -> service/branch -> API.
  OWNER only in the contract; role checks are paused (owner's choice 2026-12-20), so the page has no guard yet.
-->
<template>
  <main class="mx-auto flex w-full max-w-[1280px] flex-col gap-6 py-2 sm:py-6">
    <div>
      <UButton
        to="/settings"
        color="neutral"
        variant="ghost"
        icon="i-lucide-arrow-left"
        :label="t('settings.backToSettings')"
        class="-ms-2.5"
      />

      <div class="mt-2 flex flex-wrap items-center gap-3">
        <div class="min-w-0 flex-1">
          <h1 class="flex items-center gap-2 text-2xl font-medium text-highlighted">
            {{ t('branches.page.title') }}
            <span
              v-if="branchStore.list"
              class="inline-flex min-h-6 min-w-6 items-center justify-center rounded-md bg-accented px-1.5 text-caption font-medium text-default tabular-nums"
            >{{ branchStore.list.totalElements }}</span>
          </h1>
          <p class="mt-1 text-sm text-muted">
            {{ t('branches.page.subtitle') }}
          </p>
        </div>

        <UFieldGroup :aria-label="t('branches.page.viewAria')">
          <UTooltip :text="t('branches.page.viewTable')">
            <UButton
              type="button"
              color="neutral"
              :variant="viewMode === 'table' ? 'solid' : 'outline'"
              icon="i-lucide-table"
              :aria-label="t('branches.page.viewTable')"
              :aria-pressed="viewMode === 'table'"
              @click="viewMode = 'table'"
            />
          </UTooltip>
          <UTooltip :text="t('branches.page.viewCards')">
            <UButton
              type="button"
              color="neutral"
              :variant="viewMode === 'cards' ? 'solid' : 'outline'"
              icon="i-lucide-layout-grid"
              :aria-label="t('branches.page.viewCards')"
              :aria-pressed="viewMode === 'cards'"
              @click="viewMode = 'cards'"
            />
          </UTooltip>
        </UFieldGroup>

        <UButton
          type="button"
          color="primary"
          icon="i-lucide-plus"
          :label="t('branches.page.create')"
          @click="onCreate"
        />
      </div>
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
      v-else-if="branchStore.listStatus === 'error'"
      icon="i-lucide-circle-alert"
      :title="t('branches.page.loadFailedTitle')"
      :description="t('branches.page.loadFailedText')"
      :actions="[{ label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: () => branchStore.loadList() }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <UEmpty
      v-else-if="branchStore.branches.length === 0"
      icon="i-lucide-store"
      :title="t('branches.page.emptyTitle')"
      :description="t('branches.page.emptyText')"
      :actions="[{ label: t('branches.page.create'), color: 'primary', icon: 'i-lucide-plus', onClick: onCreate }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <template v-else>
      <BranchTable
        v-if="viewMode === 'table'"
        :branches="branchStore.branches"
        :busy-ids="branchStore.busyIds"
        @edit="onEdit"
        @delete="onDelete"
        @restore="onRestore"
      />
      <BranchCardGrid
        v-else
        :branches="branchStore.branches"
        :busy-ids="branchStore.busyIds"
        @edit="onEdit"
        @delete="onDelete"
        @restore="onRestore"
      />

      <div
        v-if="branchStore.list && branchStore.list.totalPages > 1"
        class="flex flex-wrap items-center justify-between gap-3"
      >
        <p class="text-caption text-muted tabular-nums">
          {{ t('branches.page.range', rangeOf(branchStore.list)) }}
        </p>
        <UPagination
          :page="branchStore.page + 1"
          :items-per-page="branchStore.list.size"
          :total="branchStore.list.totalElements"
          @update:page="onPageChange"
        />
      </div>
    </template>

    <BranchFormModal
      v-model:open="formOpen"
      :mode="formMode"
      :branch="editingBranch"
      :saving="formSaving"
      :server-errors="formFieldErrors"
      :banner="formBanner"
      @submit="onFormSubmit"
    />

    <ConfirmModal
      v-model:open="confirmOpen"
      :status="confirmCopy.status"
      :title="confirmCopy.title"
      :description="confirmCopy.description"
      :confirm-label="confirmCopy.confirmLabel"
      :loading="confirmLoading"
      :error="confirmError"
      @confirm="onConfirm"
    />
  </main>
</template>

<script setup lang="ts">
// Imports
import BranchCardGrid from '~/components/branch/BranchCardGrid.vue'
import BranchFormModal from '~/components/branch/BranchFormModal.vue'
import BranchTable from '~/components/branch/BranchTable.vue'
import ConfirmModal from '~/components/common/ConfirmModal.vue'
import type { BranchFieldError, BranchFormMode } from '~/components/branch/BranchFormModal.vue'
import type { BranchViewMode } from '~/constant/BranchConstant'
import type { ConfirmStatus } from '~/constant/ConfirmConstant'
import { useBranchStore } from '~/store/branch'
import type { BranchRequest, BranchResponse } from '~/types/branch'
import type { PageResponse } from '~/types/page'

// Constants
/** What the confirm dialog is asking about. */
type ConfirmAction = 'save' | 'delete' | 'restore'

const { t, locale } = useI18n()
const toast = useToast()
const branchStore = useBranchStore()

useHead({ title: () => t('pageTitle', { page: t('branches.page.title') }) })

const SKELETON_ROWS = 6
// Design system 8.12: success toasts show for 4s.
const SUCCESS_TOAST_MS = 4000

// Hooks
onMounted(() => {
  void branchStore.loadList(0)
})

// Refs
const viewMode = ref<BranchViewMode>('table')

const formOpen = ref(false)
const formMode = ref<BranchFormMode>('create')
const editingBranch = ref<BranchResponse | null>(null)
const formSaving = ref(false)
const formFieldErrors = ref<BranchFieldError[]>([])
const formBanner = ref<string | null>(null)

const confirmOpen = ref(false)
const confirmAction = ref<ConfirmAction>('delete')
/** The branch the confirm dialog is about. */
const confirmBranch = ref<BranchResponse | null>(null)
/** The edited values waiting for "Save changes?" to be confirmed. */
const pendingValues = ref<BranchRequest | null>(null)
const confirmLoading = ref(false)
const confirmError = ref<string | null>(null)

// Computed
/** True until the first answer arrives; later reloads keep the old list on screen. */
const isFirstLoad = computed(() => branchStore.list === null && branchStore.listStatus !== 'error')

/** Look and words of the confirm dialog for the action it is asking about. */
const confirmCopy = computed<{ status: ConfirmStatus, title: string, description: string, confirmLabel: string }>(() => {
  const name = confirmBranch.value ? nameOf(confirmBranch.value) : ''
  if (confirmAction.value === 'save') {
    return { status: 'info', title: t('branches.confirm.saveTitle', { name }), description: t('branches.confirm.saveText'), confirmLabel: t('branches.confirm.saveConfirm') }
  }
  if (confirmAction.value === 'restore') {
    return { status: 'success', title: t('branches.confirm.restoreTitle', { name }), description: t('branches.confirm.restoreText'), confirmLabel: t('branches.confirm.restoreConfirm') }
  }
  return { status: 'error', title: t('branches.confirm.deleteTitle', { name }), description: t('branches.confirm.deleteText'), confirmLabel: t('branches.confirm.deleteConfirm') }
})

// Functions
function onCreate() {
  openForm('create', null)
}

function onEdit(branch: BranchResponse) {
  openForm('edit', branch)
}

/** Create saves at once; an edit asks "Save changes?" first. */
async function onFormSubmit(values: BranchRequest) {
  if (formMode.value === 'create') {
    await saveForm(values)
    return
  }
  pendingValues.value = values
  openConfirm('save', editingBranch.value)
}

function onDelete(branch: BranchResponse) {
  openConfirm('delete', branch)
}

function onRestore(branch: BranchResponse) {
  openConfirm('restore', branch)
}

async function onConfirm() {
  if (confirmAction.value === 'save') {
    await confirmSave()
    return
  }
  await confirmStatusChange(confirmAction.value === 'restore')
}

function onPageChange(page: number) {
  // UPagination counts from 1, the API from 0.
  void branchStore.loadList(page - 1)
}

/** The edit was confirmed: save it. Problems go back to the form, which is still open under the dialog. */
async function confirmSave() {
  const values = pendingValues.value
  if (!values) return
  confirmLoading.value = true
  const saved = await saveForm(values)
  confirmLoading.value = false
  confirmOpen.value = false
  if (saved) pendingValues.value = null
}

/** Turns the branch off (delete) or back on (restore). Problems show inside the dialog. */
async function confirmStatusChange(active: boolean) {
  const branch = confirmBranch.value
  if (!branch) return
  confirmLoading.value = true
  confirmError.value = null
  try {
    await branchStore.changeStatus(branch.id, active)
    confirmOpen.value = false
    showSuccess(t(active ? 'branches.toast.restored' : 'branches.toast.deleted', { name: nameOf(branch) }))
  } catch (error) {
    confirmError.value = t(branchStatusErrorKey(toProblem(error)))
  } finally {
    confirmLoading.value = false
  }
}

/** Creates or updates the branch. Returns true when saved; on failure the form shows what went wrong. */
async function saveForm(values: BranchRequest): Promise<boolean> {
  formSaving.value = true
  formBanner.value = null
  formFieldErrors.value = []
  try {
    if (formMode.value === 'create') {
      await branchStore.create(values)
      showSuccess(t('branches.toast.created'))
    } else if (editingBranch.value) {
      await branchStore.update(editingBranch.value.id, values)
      showSuccess(t('branches.toast.updated'))
    }
    formOpen.value = false
    return true
  } catch (error) {
    const keys = branchSaveErrorKeys(toProblem(error))
    formFieldErrors.value = keys.fields.map(field => ({ name: field.name, message: t(field.messageKey) }))
    formBanner.value = keys.bannerKey ? t(keys.bannerKey) : null
    return false
  } finally {
    formSaving.value = false
  }
}

function openConfirm(action: ConfirmAction, branch: BranchResponse | null) {
  confirmAction.value = action
  confirmBranch.value = branch
  confirmError.value = null
  confirmOpen.value = true
}

function openForm(mode: BranchFormMode, branch: BranchResponse | null) {
  formMode.value = mode
  editingBranch.value = branch
  formFieldErrors.value = []
  formBanner.value = null
  formOpen.value = true
}

function showSuccess(title: string) {
  toast.add({ title, color: 'success', icon: 'i-lucide-circle-check', duration: SUCCESS_TOAST_MS })
}

/** The branch name in the chosen language (Khmer name when there is no English one). */
function nameOf(branch: BranchResponse): string {
  return pickLocalizedName(branch.name, branch.nameEn, locale.value)
}

/** "1-20 of 42": the numbers of the first and last branch on this page. */
function rangeOf(list: PageResponse<BranchResponse>) {
  const from = list.page * list.size + 1
  const to = Math.min((list.page + 1) * list.size, list.totalElements)
  return { from, to, total: list.totalElements }
}
</script>
