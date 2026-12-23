<!--
  The "Permissions" tab: the permission tree with search, create, edit, switch off and on.
  Create saves at once; an edit or a switch asks first with ConfirmModal (owner's choice 2026-12-21).
  Data path: this component -> store/permission -> service/permission -> API.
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
      <USelect
        v-model="statusFilter"
        :items="statusItems"
        :aria-label="t('permissions.filters.status')"
        class="w-full sm:w-44"
      />
      <UButton
        type="button"
        color="primary"
        icon="i-lucide-plus"
        :label="t('permissions.actions.add')"
        class="justify-center"
        @click="openForm(null, null)"
      />
    </div>

    <UEmpty
      v-if="store.listStatus === 'error'"
      icon="i-lucide-circle-alert"
      :title="t('permissions.page.loadFailedTitle')"
      :description="t('permissions.page.loadFailedText')"
      :actions="[{ label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: () => store.loadList() }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <div
      v-else-if="store.list === null"
      class="flex flex-col gap-2 rounded-xl bg-default p-4 ring ring-default"
    >
      <USkeleton
        v-for="row in SKELETON_ROWS"
        :key="row"
        class="h-12 w-full"
      />
    </div>

    <UEmpty
      v-else-if="store.list.length === 0"
      icon="i-lucide-shield-plus"
      :title="t('permissions.page.emptyTitle')"
      :description="t('permissions.page.emptyText')"
      :actions="[{ label: t('permissions.actions.add'), color: 'primary', icon: 'i-lucide-plus', onClick: () => openForm(null, null) }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <UEmpty
      v-else-if="tree.length === 0"
      icon="i-lucide-search-x"
      :title="t('permissions.page.noMatchTitle')"
      :actions="[{ label: t('permissions.filters.clear'), color: 'neutral', variant: 'soft', onClick: clearFilters }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <PermissionTree
      v-else
      v-model:expanded-codes="expandedCodes"
      :nodes="tree"
      class="rounded-xl bg-default p-2 ring ring-default sm:p-3"
    >
      <template #default="{ node: { permission, children } }">
        <div class="flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-elevated/60 sm:gap-3">
          <UIcon
            :name="children.length > 0 ? 'i-lucide-folder' : 'i-lucide-shield-check'"
            :class="['size-4 shrink-0', permission.active ? 'text-primary' : 'text-dimmed']"
            aria-hidden="true"
          />
          <div class="min-w-0 flex-1">
            <p :class="['break-words text-sm font-medium', permission.active ? 'text-highlighted' : 'text-muted']">
              {{ permission.description }}
              <UBadge
                v-if="!permission.active"
                color="neutral"
                variant="subtle"
                size="sm"
                :label="t('permissions.status.inactive')"
                class="ms-1"
              />
            </p>
            <p class="break-all text-caption text-muted">
              {{ permission.code }}
            </p>
          </div>
          <div class="flex shrink-0">
            <!-- A switched-off permission can't be a parent (design 4.3), so it has no "add below". -->
            <UButton
              v-if="permission.active"
              type="button"
              color="neutral"
              variant="ghost"
              size="sm"
              icon="i-lucide-plus"
              :title="t('permissions.actions.addBelow')"
              :aria-label="t('permissions.actions.addBelowAria', { name: permission.description })"
              @click="openForm(null, permission.code)"
            />
            <UButton
              type="button"
              color="neutral"
              variant="ghost"
              size="sm"
              icon="i-lucide-pencil"
              :title="t('permissions.actions.edit')"
              :aria-label="t('permissions.actions.editAria', { name: permission.description })"
              @click="openForm(permission, null)"
            />
            <UButton
              type="button"
              :color="permission.active ? 'error' : 'success'"
              variant="ghost"
              size="sm"
              :icon="permission.active ? 'i-lucide-power-off' : 'i-lucide-rotate-ccw'"
              :title="permission.active ? t('permissions.actions.turnOff') : t('permissions.actions.turnOn')"
              :aria-label="permission.active ? t('permissions.actions.turnOffAria', { name: permission.description }) : t('permissions.actions.turnOnAria', { name: permission.description })"
              @click="openConfirm(permission.active ? 'turnOff' : 'turnOn', permission)"
            />
          </div>
        </div>
      </template>
    </PermissionTree>

    <PermissionFormModal
      v-model:open="formOpen"
      :permission="editingPermission"
      :initial-parent-code="initialParentCode"
      :permissions="store.list ?? []"
      :saving="formSaving"
      :server-errors="formFieldErrors"
      :banner="formBanner"
      @submit="onFormSubmit"
    />

    <ConfirmModal
      v-model:open="confirmOpen"
      :status="CONFIRM_STATUSES[confirmAction]"
      :title="t(`permissions.confirm.${confirmAction}.title`, { name: confirmPermission?.description ?? '' })"
      :description="t(`permissions.confirm.${confirmAction}.text`)"
      :confirm-label="t(`permissions.confirm.${confirmAction}.button`)"
      :loading="confirmLoading"
      :error="confirmError"
      @confirm="onConfirm"
    />
  </div>
</template>

<script setup lang="ts">
// Imports
import ConfirmModal from '~/components/common/ConfirmModal.vue'
import PermissionFormModal from '~/components/permission/PermissionFormModal.vue'
import type { PermissionFieldError } from '~/components/permission/PermissionFormModal.vue'
import PermissionTree from '~/components/permission/PermissionTree.vue'
import type { ConfirmStatus } from '~/constant/ConfirmConstant'
import { PERMISSION_STATUS_FILTERS } from '~/constant/PermissionConstant'
import { usePermissionStore } from '~/store/permission'
import type { PermissionCreateRequest, PermissionResponse, PermissionStatusFilter } from '~/types/permission'

// Constants
/** What the confirm dialog asks about; also its translation key: permissions.confirm.<action>. */
type ConfirmAction = 'save' | 'turnOff' | 'turnOn'

const { t } = useI18n()
const toast = useToast()
const store = usePermissionStore()

const CONFIRM_STATUSES: Record<ConfirmAction, ConfirmStatus> = { save: 'info', turnOff: 'error', turnOn: 'success' }
const SKELETON_ROWS = 6
const SUCCESS_TOAST_MS = 4000

// Hooks
onMounted(() => {
  void store.loadList()
})

// Refs
const searchText = ref('')
const statusFilter = ref<PermissionStatusFilter>('all')
/** Codes of the permissions whose children are shown. Empty = all closed, as the page starts. */
const expandedCodes = ref<string[]>([])

const formOpen = ref(false)
/** The permission being edited; null while creating. */
const editingPermission = ref<PermissionResponse | null>(null)
const initialParentCode = ref<string | null>(null)
const formSaving = ref(false)
const formFieldErrors = ref<PermissionFieldError[]>([])
const formBanner = ref<string | null>(null)

const confirmOpen = ref(false)
const confirmAction = ref<ConfirmAction>('save')
const confirmPermission = ref<PermissionResponse | null>(null)
/** The edited values waiting for "Save changes?" to be confirmed. */
const pendingValues = ref<PermissionCreateRequest | null>(null)
const confirmLoading = ref(false)
const confirmError = ref<string | null>(null)

// Computed
const statusItems = computed(() => PERMISSION_STATUS_FILTERS.map(filter => ({ value: filter.value, label: t(filter.labelKey) })))

const tree = computed(() =>
  buildPermissionTree(filterPermissions(store.list ?? [], searchText.value, statusFilter.value)))

// Watchers
// While filtering, open everything so no match stays hidden in a closed branch; without a filter, close it again.
watch([searchText, statusFilter], () => {
  const isFiltering = searchText.value.trim() !== '' || statusFilter.value !== 'all'
  expandedCodes.value = isFiltering ? (store.list ?? []).map(permission => permission.code) : []
})

// Functions
/** Create saves at once; an edit asks "Save changes?" first. */
async function onFormSubmit(values: PermissionCreateRequest) {
  if (!editingPermission.value) {
    await saveForm(values)
    return
  }
  pendingValues.value = values
  openConfirm('save', editingPermission.value)
}

async function onConfirm() {
  confirmLoading.value = true
  if (confirmAction.value === 'save') {
    // Problems go back to the form, which is still open under the dialog.
    if (pendingValues.value) await saveForm(pendingValues.value)
    confirmOpen.value = false
  } else {
    await changeStatus(confirmAction.value === 'turnOn')
  }
  confirmLoading.value = false
}

/** Creates or updates the permission; on failure the form shows what went wrong. */
async function saveForm(values: PermissionCreateRequest) {
  const edited = editingPermission.value
  formSaving.value = true
  formBanner.value = null
  formFieldErrors.value = []
  try {
    if (edited) {
      await store.update(edited.code, { parentCode: values.parentCode, description: values.description })
    } else {
      await store.create(values)
    }
    openBranchesAbove(values.code)
    formOpen.value = false
    showSuccess(edited ? t('permissions.toast.updated') : t('permissions.toast.created'))
  } catch (error) {
    const keys = permissionSaveErrorKeys(toProblem(error))
    formFieldErrors.value = keys.fields.map(field => ({ name: field.name, message: t(field.messageKey) }))
    formBanner.value = keys.bannerKey ? t(keys.bannerKey) : null
  } finally {
    formSaving.value = false
  }
}

/** Switches the permission off or on. Problems (e.g. children still on) show inside the dialog. */
async function changeStatus(active: boolean) {
  if (!confirmPermission.value) return
  confirmError.value = null
  try {
    await store.changeStatus(confirmPermission.value.code, active)
    confirmOpen.value = false
    showSuccess(active ? t('permissions.toast.turnedOn') : t('permissions.toast.turnedOff'))
  } catch (error) {
    confirmError.value = t(permissionStatusErrorKey(toProblem(error)))
  }
}

function openForm(permission: PermissionResponse | null, parentCode: string | null) {
  editingPermission.value = permission
  initialParentCode.value = parentCode
  formFieldErrors.value = []
  formBanner.value = null
  formOpen.value = true
}

function openConfirm(action: ConfirmAction, permission: PermissionResponse) {
  confirmAction.value = action
  confirmPermission.value = permission
  confirmError.value = null
  confirmOpen.value = true
}

/** Opens every branch that holds this permission, so the person sees what they just saved. */
function openBranchesAbove(code: string) {
  const permissions = store.list ?? []
  const codesAbove = permissions
    .map(permission => permission.code)
    .filter(otherCode => otherCode !== code && codesFrom(permissions, otherCode).has(code))
  expandedCodes.value = withPermissionCodes(expandedCodes.value, codesAbove, true)
}

function clearFilters() {
  searchText.value = ''
  statusFilter.value = 'all'
}

function showSuccess(title: string) {
  toast.add({ title, color: 'success', icon: 'i-lucide-circle-check', duration: SUCCESS_TOAST_MS })
}
</script>
