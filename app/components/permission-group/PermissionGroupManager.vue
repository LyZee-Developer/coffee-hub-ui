<!--
  The permission groups with search, create, edit and remove. A group opens to show what is in it; all start closed.
  A brand-new group saves at once; anything that changes an existing permission asks first with ConfirmModal
  (owner's choice 2026-12-21).
  Data path: this component -> store/permissionGroup -> service/permission -> API.
-->
<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-2 sm:flex-row">
      <UInput
        v-model="searchText"
        icon="i-lucide-search"
        :placeholder="t('permissions.filters.search')"
        :aria-label="t('permissions.filters.search')"
        class="w-full sm:flex-1"
      />
      <UButton
        type="button"
        color="primary"
        icon="i-lucide-plus"
        :label="t('permissionGroups.actions.add')"
        :disabled="store.permissions === null"
        class="justify-center"
        @click="openForm(null)"
      />
    </div>

    <UEmpty
      v-if="store.loadStatus === 'error'"
      icon="i-lucide-circle-alert"
      :title="t('permissionGroups.page.loadFailedTitle')"
      :description="t('permissions.page.loadFailedText')"
      :actions="[{ label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: () => store.loadGroups() }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <div
      v-else-if="store.permissions === null"
      class="flex flex-col gap-2 rounded-xl bg-default p-4 ring ring-default"
    >
      <USkeleton
        v-for="row in SKELETON_ROWS"
        :key="row"
        class="h-12 w-full"
      />
    </div>

    <UEmpty
      v-else-if="store.groups.length === 0"
      icon="i-lucide-folder-lock"
      :title="t('permissionGroups.page.emptyTitle')"
      :description="t('permissionGroups.page.emptyText')"
      :actions="[{ label: t('permissionGroups.actions.add'), color: 'primary', icon: 'i-lucide-plus', onClick: () => openForm(null) }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <UEmpty
      v-else-if="shownGroups.length === 0"
      icon="i-lucide-search-x"
      :title="t('permissionGroups.page.noMatchTitle')"
      :actions="[{ label: t('permissionGroups.actions.clearSearch'), color: 'neutral', variant: 'soft', onClick: clearSearch }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <template v-else>
      <ul class="flex flex-col gap-3">
        <li
          v-for="group in shownPage.content"
          :key="group.permission.code"
          class="rounded-xl bg-default ring ring-default"
        >
          <PermissionGroupRow
            :group="group"
            @edit="openForm(group.permission)"
            @remove="openRemoveConfirm(group.permission)"
          />
        </li>
      </ul>
      <TablePagination
        :page="shownPage"
        @change-page="showPage"
        @change-size="changePageSize"
      />
    </template>

    <PermissionGroupFormModal
      v-model:open="formOpen"
      :group="editingPermission"
      :permissions="store.permissions ?? []"
      :item-codes-by-code="store.itemCodesByCode"
      :saving="formSaving"
      :server-errors="formFieldErrors"
      :banner="formBanner"
      @submit="onFormSubmit"
    />

    <ConfirmModal
      v-model:open="confirmOpen"
      :status="CONFIRM_STATUSES[confirmAction]"
      :title="t(`permissionGroups.confirm.${confirmAction}.title`, { name: confirmName })"
      :description="t(`permissionGroups.confirm.${confirmAction}.text`)"
      :confirm-label="t(`permissionGroups.confirm.${confirmAction}.button`)"
      :loading="confirmLoading"
      :error="confirmError"
      @confirm="onConfirm"
    />
  </div>
</template>

<script setup lang="ts">
// Imports
import ConfirmModal from '~/components/common/ConfirmModal.vue'
import TablePagination from '~/components/common/TablePagination.vue'
import PermissionGroupFormModal from '~/components/permission-group/PermissionGroupFormModal.vue'
import type { PermissionGroupFieldError, PermissionGroupFormResult } from '~/components/permission-group/PermissionGroupFormModal.vue'
import PermissionGroupRow from '~/components/permission-group/PermissionGroupRow.vue'
import type { ConfirmStatus } from '~/constant/ConfirmConstant'
import { usePermissionGroupStore } from '~/store/permissionGroup'
import type { PermissionCreateRequest, PermissionResponse } from '~/types/permission'

// Constants
/** What the confirm dialog asks about; also its translation key: permissionGroups.confirm.<action>. */
type ConfirmAction = 'save' | 'remove'

const { t } = useI18n()
const toast = useToast()
const store = usePermissionGroupStore()

const CONFIRM_STATUSES: Record<ConfirmAction, ConfirmStatus> = { save: 'info', remove: 'error' }
const SKELETON_ROWS = 4
const SUCCESS_TOAST_MS = 4000

// Hooks
onMounted(() => {
  void store.loadGroups()
})

// Refs
const searchText = ref('')

const formOpen = ref(false)
/** The main permission of the group being edited; null while creating. */
const editingPermission = ref<PermissionResponse | null>(null)
const formSaving = ref(false)
const formFieldErrors = ref<PermissionGroupFieldError[]>([])
const formBanner = ref<string | null>(null)

const confirmOpen = ref(false)
const confirmAction = ref<ConfirmAction>('save')
/** The main permission of the group the dialog asks about. */
const confirmCode = ref('')
/** The form's values waiting for "Save changes?" to be confirmed. */
const pendingResult = ref<PermissionGroupFormResult | null>(null)
const confirmLoading = ref(false)
const confirmError = ref<string | null>(null)

// Computed
const shownGroups = computed(() => filterPermissionGroups(store.groups, searchText.value))
const { shownPage, showPage, changePageSize } = useListPaging(() => shownGroups.value, () => searchText.value)

const confirmName = computed(() => {
  const permission = store.permissions?.find(candidate => candidate.code === confirmCode.value)
  return permission?.description ?? confirmCode.value
})

// Functions
/** A new permission saves at once. An existing one may already be given to roles, so that asks first. */
async function onFormSubmit(result: PermissionGroupFormResult) {
  if (result.newPermission) {
    await saveForm(result)
    return
  }
  pendingResult.value = result
  openConfirm('save', result.code)
}

async function onConfirm() {
  confirmLoading.value = true
  if (confirmAction.value === 'save') {
    // Problems go back to the form, which is still open under the dialog.
    if (pendingResult.value) await saveForm(pendingResult.value)
    confirmOpen.value = false
  } else {
    await removeGroup(confirmCode.value)
  }
  confirmLoading.value = false
}

/** Saving is two calls: create the main permission when it is new, then put the ticked permissions in it. */
async function saveForm(result: PermissionGroupFormResult) {
  formSaving.value = true
  formBanner.value = null
  formFieldErrors.value = []
  if (!result.newPermission) {
    await saveItems(result)
  } else {
    const created = await createMainPermission(result.newPermission)
    const isSaved = created !== null && await saveItems(result)
    // The permission exists now, so the open form goes on as an edit; creating it again would say "code taken".
    if (created && !isSaved) {
      editingPermission.value = created
      formBanner.value = t('permissionGroups.errors.createdWithoutItems')
      // The new permission belongs in the lists behind the form too.
      await store.loadGroups()
    }
  }
  formSaving.value = false
}

/** Creates the main permission, or returns null and shows in the form what went wrong. */
async function createMainPermission(body: PermissionCreateRequest): Promise<PermissionResponse | null> {
  try {
    return await store.createPermission(body)
  } catch (error) {
    const keys = permissionSaveErrorKeys(toProblem(error))
    formFieldErrors.value = keys.fields.map(field => ({ name: field.name, message: t(field.messageKey) }))
    formBanner.value = keys.bannerKey ? t(keys.bannerKey) : null
    return null
  }
}

/** Saves what is in the group and closes the form. Returns false when it failed; the form shows why. */
async function saveItems(result: PermissionGroupFormResult): Promise<boolean> {
  try {
    await store.saveItems(result.code, result.itemCodes)
    formOpen.value = false
    showSuccess(editingPermission.value ? t('permissionGroups.toast.updated') : t('permissionGroups.toast.created'))
    return true
  } catch (error) {
    formBanner.value = t(permissionGroupErrorKey(toProblem(error)))
    return false
  }
}

/** Takes everything out of the group. The permissions stay. Problems show inside the dialog. */
async function removeGroup(code: string) {
  confirmError.value = null
  try {
    await store.saveItems(code, [])
    confirmOpen.value = false
    showSuccess(t('permissionGroups.toast.removed'))
  } catch (error) {
    confirmError.value = t(permissionGroupErrorKey(toProblem(error)))
  }
}

function openForm(permission: PermissionResponse | null) {
  editingPermission.value = permission
  formFieldErrors.value = []
  formBanner.value = null
  formOpen.value = true
}

function openRemoveConfirm(permission: PermissionResponse) {
  openConfirm('remove', permission.code)
}

function openConfirm(action: ConfirmAction, code: string) {
  confirmAction.value = action
  confirmCode.value = code
  confirmError.value = null
  confirmOpen.value = true
}

function clearSearch() {
  searchText.value = ''
}

function showSuccess(title: string) {
  toast.add({ title, color: 'success', icon: 'i-lucide-circle-check', duration: SUCCESS_TOAST_MS })
}
</script>
