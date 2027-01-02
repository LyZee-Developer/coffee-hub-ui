<!--
  The roles, with search, add, edit, delete and the choice of what each role may do. A row opens to show its permissions.
  Adding a role saves at once; every change and delete asks first with ConfirmModal (owner's choice 2026-12-21).
  Data path: this component -> store/role -> service/role -> API.
-->
<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-2 sm:flex-row">
      <UInput
        v-model="searchText"
        icon="i-lucide-search"
        :placeholder="t('roles.page.search')"
        :aria-label="t('roles.page.search')"
        class="w-full sm:flex-1"
      />
      <UButton
        type="button"
        color="primary"
        icon="i-lucide-plus"
        :label="t('roles.actions.add')"
        class="justify-center"
        @click="openForm(null)"
      />
    </div>

    <UEmpty
      v-if="store.loadStatus === 'error'"
      icon="i-lucide-circle-alert"
      :title="t('roles.page.loadFailedTitle')"
      :description="t('permissions.page.loadFailedText')"
      :actions="[{ label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: () => store.load() }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <div
      v-else-if="store.roles === null"
      class="flex flex-col gap-2 rounded-xl bg-default p-4 ring ring-default"
    >
      <USkeleton
        v-for="row in SKELETON_ROWS"
        :key="row"
        class="h-12 w-full"
      />
    </div>

    <UEmpty
      v-else-if="store.roles.length === 0"
      icon="i-lucide-users"
      :title="t('roles.page.emptyTitle')"
      :description="t('roles.page.emptyText')"
      :actions="[{ label: t('roles.actions.add'), color: 'primary', icon: 'i-lucide-plus', onClick: () => openForm(null) }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <UEmpty
      v-else-if="shownRoles.length === 0"
      icon="i-lucide-search-x"
      :title="t('roles.page.noMatchTitle')"
      :actions="[{ label: t('roles.page.clearSearch'), color: 'neutral', variant: 'soft', onClick: clearSearch }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <template v-else>
      <ul class="flex flex-col gap-3">
        <li
          v-for="role in shownPage.content"
          :key="role.id"
          class="rounded-xl bg-default ring ring-default"
        >
          <RoleRow
            :role="role"
            :permissions="store.permissions"
            @choose-permissions="openPermissions(role)"
            @edit="openForm(role)"
            @delete="openConfirm('delete', role)"
          />
        </li>
      </ul>
      <TablePagination
        :page="shownPage"
        @change-page="showPage"
        @change-size="changePageSize"
      />
    </template>

    <RoleFormModal
      v-model:open="formOpen"
      :role="editingRole"
      :saving="formSaving"
      :server-errors="formFieldErrors"
      :banner="formBanner"
      @submit="onFormSubmit"
    />

    <RolePermissionsModal
      v-model:open="permissionsOpen"
      :role="permissionsRole"
      :permissions="store.permissions"
      @submit="onPermissionsSubmit"
    />

    <ConfirmModal
      v-model:open="confirmOpen"
      :status="confirmAction === 'delete' ? 'error' : 'info'"
      :title="t(`roles.confirm.${confirmAction}.title`, { name: confirmRole ? nameOf(confirmRole) : '' })"
      :description="t(`roles.confirm.${confirmAction}.text`)"
      :confirm-label="t(`roles.confirm.${confirmAction}.button`)"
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
import RoleFormModal from '~/components/role/RoleFormModal.vue'
import type { RoleFieldError } from '~/components/role/RoleFormModal.vue'
import RolePermissionsModal from '~/components/role/RolePermissionsModal.vue'
import RoleRow from '~/components/role/RoleRow.vue'
import { useRoleStore } from '~/store/role'
import type { RoleSummary } from '~/types/auth'
import type { RoleRequest, RoleWithPermissions } from '~/types/role'

// Constants
/** What the confirm dialog asks about; also its translation key: roles.confirm.<action>. */
type ConfirmAction = 'save' | 'delete' | 'permissions'

const { t, locale } = useI18n()
const toast = useToast()
const store = useRoleStore()

const SKELETON_ROWS = 4
const SUCCESS_TOAST_MS = 4000

// Hooks
onMounted(() => {
  void store.load()
})

// Refs
const searchText = ref('')

const formOpen = ref(false)
/** The role being edited; null while adding one. */
const editingRole = ref<RoleWithPermissions | null>(null)
const formSaving = ref(false)
const formFieldErrors = ref<RoleFieldError[]>([])
const formBanner = ref<string | null>(null)

const permissionsOpen = ref(false)
/** The role whose permissions are being chosen. */
const permissionsRole = ref<RoleWithPermissions | null>(null)

const confirmOpen = ref(false)
const confirmAction = ref<ConfirmAction>('save')
const confirmRole = ref<RoleWithPermissions | null>(null)
/** The edited values, or the complete new permission list, waiting for the confirm dialog. */
const pendingValues = ref<RoleRequest | null>(null)
const pendingCodes = ref<string[]>([])
const confirmLoading = ref(false)
const confirmError = ref<string | null>(null)

// Computed
const shownRoles = computed(() => filterRoles(store.roles ?? [], searchText.value))
const { shownPage, showPage, changePageSize } = useListPaging(() => shownRoles.value, () => searchText.value)

// Functions
/** Adding saves at once; an edit asks "Save changes?" first. */
function onFormSubmit(values: RoleRequest) {
  if (!editingRole.value) {
    void saveForm(values)
    return
  }
  pendingValues.value = values
  openConfirm('save', editingRole.value)
}

function onPermissionsSubmit(permissionCodes: string[]) {
  if (!permissionsRole.value) return
  pendingCodes.value = permissionCodes
  openConfirm('permissions', permissionsRole.value)
}

async function onConfirm() {
  if (!confirmRole.value) return
  confirmLoading.value = true
  if (confirmAction.value === 'save') {
    // Problems go back to the form, which is still open under the dialog.
    if (pendingValues.value) await saveForm(pendingValues.value)
    confirmOpen.value = false
  } else if (confirmAction.value === 'delete') {
    await deleteRole(confirmRole.value)
  } else {
    await savePermissions(confirmRole.value)
  }
  confirmLoading.value = false
}

/** Creates or updates the role; on failure the form shows what went wrong. */
async function saveForm(values: RoleRequest) {
  const edited = editingRole.value
  formSaving.value = true
  formBanner.value = null
  formFieldErrors.value = []
  try {
    if (edited) {
      await store.update(edited.id, values)
      showSuccess(t('roles.toast.updated'))
    } else {
      await store.create(values)
      // Otherwise an old search could hide the new role.
      clearSearch()
      showSuccess(t('roles.toast.created', { name: pickLocalizedName(values.name, values.nameEn, locale.value) }))
    }
    formOpen.value = false
  } catch (error) {
    const keys = roleSaveErrorKeys(toProblem(error))
    formFieldErrors.value = keys.fields.map(field => ({ name: field.name, message: t(field.messageKey) }))
    formBanner.value = keys.bannerKey ? t(keys.bannerKey) : null
  } finally {
    formSaving.value = false
  }
}

/** Problems show inside the dialog, e.g. when employees still have the role. */
async function deleteRole(role: RoleWithPermissions) {
  confirmError.value = null
  try {
    await store.remove(role.id)
    confirmOpen.value = false
    showSuccess(t('roles.toast.deleted', { name: nameOf(role) }))
  } catch (error) {
    confirmError.value = t(roleDeleteErrorKey(toProblem(error)))
  }
}

async function savePermissions(role: RoleWithPermissions) {
  confirmError.value = null
  try {
    await store.replacePermissions(role.id, pendingCodes.value)
    confirmOpen.value = false
    permissionsOpen.value = false
    showSuccess(t('permissions.toast.roleSaved'))
  } catch (error) {
    confirmError.value = t(rolePermissionsErrorKey(toProblem(error)))
  }
}

function openForm(role: RoleWithPermissions | null) {
  editingRole.value = role
  formFieldErrors.value = []
  formBanner.value = null
  formOpen.value = true
}

function openPermissions(role: RoleWithPermissions) {
  permissionsRole.value = role
  permissionsOpen.value = true
}

function openConfirm(action: ConfirmAction, role: RoleWithPermissions) {
  confirmAction.value = action
  confirmRole.value = role
  confirmError.value = null
  confirmOpen.value = true
}

function clearSearch() {
  searchText.value = ''
}

function nameOf(role: RoleSummary): string {
  return pickLocalizedName(role.name, role.nameEn, locale.value)
}

function showSuccess(title: string) {
  toast.add({ title, color: 'success', icon: 'i-lucide-circle-check', duration: SUCCESS_TOAST_MS })
}
</script>
