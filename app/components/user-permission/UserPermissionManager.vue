<!--
  The users with extra permissions, with search, create, edit and remove. A row opens to show what the user may do.
  Giving permissions to a new user saves at once; changing or removing asks first with ConfirmModal
  (owner's choice 2026-12-21).
  Data path: this component -> store/userPermission -> service/userPermission -> API.
-->
<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-2 sm:flex-row">
      <UInput
        v-model="searchText"
        icon="i-lucide-search"
        :placeholder="t('userPermissions.page.search')"
        :aria-label="t('userPermissions.page.search')"
        class="w-full sm:flex-1"
      />
      <UButton
        type="button"
        color="primary"
        icon="i-lucide-user-plus"
        :label="t('userPermissions.actions.add')"
        :disabled="store.users === null"
        class="justify-center"
        @click="openForm(null)"
      />
    </div>

    <UEmpty
      v-if="store.loadStatus === 'error'"
      icon="i-lucide-circle-alert"
      :title="t('userPermissions.page.loadFailedTitle')"
      :description="t('permissions.page.loadFailedText')"
      :actions="[{ label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: () => store.load() }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <div
      v-else-if="store.users === null"
      class="flex flex-col gap-2 rounded-xl bg-default p-4 ring ring-default"
    >
      <USkeleton
        v-for="row in SKELETON_ROWS"
        :key="row"
        class="h-12 w-full"
      />
    </div>

    <UEmpty
      v-else-if="store.users.length === 0"
      icon="i-lucide-user-cog"
      :title="t('userPermissions.page.emptyTitle')"
      :description="t('userPermissions.page.emptyText')"
      :actions="[{ label: t('userPermissions.actions.add'), color: 'primary', icon: 'i-lucide-user-plus', onClick: () => openForm(null) }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <UEmpty
      v-else-if="shownUsers.length === 0"
      icon="i-lucide-search-x"
      :title="t('userPermissions.page.noMatchTitle')"
      :actions="[{ label: t('userPermissions.page.clearSearch'), color: 'neutral', variant: 'soft', onClick: clearSearch }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <ul
      v-else
      class="flex flex-col gap-3"
    >
      <li
        v-for="user in shownUsers"
        :key="user.userAccountId"
        class="rounded-xl bg-default ring ring-default"
      >
        <UserPermissionRow
          :user="user"
          :role-name="userRoleLabel(user.roleCode, roleNames, t('employees.noRole'))"
          :permissions="store.permissions"
          @edit="openForm(user)"
          @remove="openConfirm('remove', user, [])"
        />
      </li>
    </ul>

    <UserPermissionFormModal
      v-model:open="formOpen"
      :is-editing="editingUser !== null"
      :user="editingUser ?? store.pickedUser"
      :user-status="store.pickedUserStatus"
      :accounts="store.accountsToAdd"
      :permissions="store.permissions"
      :role-names="roleNames"
      :saving="formSaving"
      :banner="formBanner"
      @pick-user="store.pickUser"
      @submit="onFormSubmit"
    />

    <ConfirmModal
      v-model:open="confirmOpen"
      :status="confirmAction === 'remove' ? 'error' : 'info'"
      :title="t(`userPermissions.confirm.${confirmAction}.title`, { name: confirmName })"
      :description="t(`userPermissions.confirm.${confirmAction}.text`)"
      :confirm-label="t(`userPermissions.confirm.${confirmAction}.button`)"
      :loading="confirmLoading"
      :error="confirmError"
      @confirm="onConfirm"
    />
  </div>
</template>

<script setup lang="ts">
// Imports
import ConfirmModal from '~/components/common/ConfirmModal.vue'
import UserPermissionFormModal from '~/components/user-permission/UserPermissionFormModal.vue'
import UserPermissionRow from '~/components/user-permission/UserPermissionRow.vue'
import { useUserPermissionStore } from '~/store/userPermission'
import type { UserPermissionsResponse } from '~/types/userPermission'

// Constants
/** What the confirm dialog asks about; also its translation key: userPermissions.confirm.<action>. */
type ConfirmAction = 'save' | 'remove'

const { t, locale } = useI18n()
const toast = useToast()
const store = useUserPermissionStore()

const SKELETON_ROWS = 4
const SUCCESS_TOAST_MS = 4000

// Hooks
onMounted(() => {
  void store.load()
})

// Refs
const searchText = ref('')

const formOpen = ref(false)
/** The user being edited; null while giving permissions to a new one. */
const editingUser = ref<UserPermissionsResponse | null>(null)
const formSaving = ref(false)
const formBanner = ref<string | null>(null)

const confirmOpen = ref(false)
const confirmAction = ref<ConfirmAction>('save')
/** The user the dialog asks about, and the complete list to save when it is confirmed. */
const confirmUser = ref<UserPermissionsResponse | null>(null)
const confirmCodes = ref<string[]>([])
const confirmLoading = ref(false)
const confirmError = ref<string | null>(null)

// Computed
const shownUsers = computed(() => filterUserPermissions(store.users ?? [], searchText.value))

const roleNames = computed<Record<string, string>>(() => Object.fromEntries(
  store.roles.map(role => [role.code, pickLocalizedName(role.name, role.nameEn, locale.value)])
))

const confirmName = computed(() => confirmUser.value ? nameOf(confirmUser.value) : '')

// Functions
function onFormSubmit(userAccountId: number, permissionCodes: string[]) {
  if (editingUser.value) {
    // No ticks left is the same as removing everything, so it asks the same question.
    openConfirm(permissionCodes.length > 0 ? 'save' : 'remove', editingUser.value, permissionCodes)
    return
  }
  void givePermissions(userAccountId, permissionCodes)
}

async function onConfirm() {
  if (!confirmUser.value) return
  confirmLoading.value = true
  confirmError.value = null
  try {
    await store.replace(confirmUser.value.userAccountId, confirmCodes.value)
    confirmOpen.value = false
    formOpen.value = false
    showSuccess(confirmAction.value === 'remove' ? t('userPermissions.toast.removed') : t('userPermissions.toast.updated'))
  } catch (error) {
    confirmError.value = t(userPermissionsErrorKey(toProblem(error)))
  } finally {
    confirmLoading.value = false
  }
}

async function givePermissions(userAccountId: number, permissionCodes: string[]) {
  // The picked user is cleared when the form opens again, so its name is read before saving.
  const name = store.pickedUser ? nameOf(store.pickedUser) : ''
  formSaving.value = true
  formBanner.value = null
  try {
    await store.create({ userAccountId, permissionCodes })
    formOpen.value = false
    showSuccess(t('userPermissions.toast.created', { name }))
  } catch (error) {
    formBanner.value = t(userPermissionsErrorKey(toProblem(error)))
  } finally {
    formSaving.value = false
  }
}

function openForm(user: UserPermissionsResponse | null) {
  store.clearPickedUser()
  editingUser.value = user
  formBanner.value = null
  formOpen.value = true
}

function openConfirm(action: ConfirmAction, user: UserPermissionsResponse, permissionCodes: string[]) {
  confirmAction.value = action
  confirmUser.value = user
  confirmCodes.value = permissionCodes
  confirmError.value = null
  confirmOpen.value = true
}

function clearSearch() {
  searchText.value = ''
}

function nameOf(user: UserPermissionsResponse): string {
  return pickLocalizedName(user.fullName, user.fullNameEn, locale.value)
}

function showSuccess(title: string) {
  toast.add({ title, color: 'success', icon: 'i-lucide-circle-check', duration: SUCCESS_TOAST_MS })
}
</script>
