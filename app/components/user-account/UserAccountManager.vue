<!--
  The employees' user accounts, with search and paging: create one, reset its password, turn it off or on.
  Creating saves at once; every change asks first with ConfirmModal (owner's choice 2026-12-21).
  Data path: this component -> store/userAccount -> service/userAccount + service/employee -> API.
-->
<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-2 sm:flex-row">
      <UInput
        v-model="searchText"
        icon="i-lucide-search"
        :placeholder="t('userAccounts.page.search')"
        :aria-label="t('userAccounts.page.search')"
        class="w-full sm:flex-1"
      />
      <UButton
        type="button"
        color="primary"
        icon="i-lucide-user-plus"
        :label="t('userAccounts.actions.create')"
        class="justify-center"
        @click="openForm(null)"
      />
    </div>

    <UEmpty
      v-if="store.listStatus === 'error'"
      icon="i-lucide-circle-alert"
      :title="t('userAccounts.page.loadFailedTitle')"
      :description="t('userAccounts.page.loadFailedText')"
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
      v-else-if="store.list.content.length === 0 && store.searchText.trim() !== ''"
      icon="i-lucide-search-x"
      :title="t('userAccounts.page.noMatchTitle')"
      :actions="[{ label: t('userAccounts.page.clearSearch'), color: 'neutral', variant: 'soft', onClick: clearSearch }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <UEmpty
      v-else-if="store.list.content.length === 0"
      icon="i-lucide-user-key"
      :title="t('userAccounts.page.emptyTitle')"
      :description="t('userAccounts.page.emptyText')"
      :actions="[{ label: t('userAccounts.actions.create'), color: 'primary', icon: 'i-lucide-user-plus', onClick: () => openForm(null) }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <template v-else>
      <ul class="flex flex-col gap-3">
        <li
          v-for="row in store.list.content"
          :key="row.account.id"
          class="rounded-xl bg-default ring ring-default"
        >
          <UserAccountRow
            :employee="row.employee"
            :account="row.account"
            @reset-password="openForm(row)"
            @disable="openConfirm(isOwnAccount(row) ? 'disableOwn' : 'disable', row)"
            @enable="openConfirm('enable', row)"
          />
        </li>
      </ul>

      <div
        v-if="store.list.totalPages > 1"
        class="flex flex-wrap items-center justify-between gap-3"
      >
        <p class="text-caption text-muted tabular-nums">
          {{ t('userAccounts.page.range', { ...getShownRange(store.list), total: store.list.totalElements }) }}
        </p>
        <UPagination
          :page="store.page + 1"
          :items-per-page="store.list.size"
          :total="store.list.totalElements"
          @update:page="onPageChange"
        />
      </div>
    </template>

    <UserAccountFormModal
      v-model:open="formOpen"
      :reset-target="resetTarget"
      :employees="store.employeesWithoutLogin"
      :employees-status="store.optionsStatus"
      :saving="formSaving"
      :server-errors="formFieldErrors"
      :banner="formBanner"
      @reload-employees="store.loadEmployeesWithoutLogin"
      @create="createAccount"
      @reset="onResetSubmit"
    />

    <ConfirmModal
      v-model:open="confirmOpen"
      :status="CONFIRM_LOOKS[confirmAction]"
      :title="t(`userAccounts.confirm.${confirmAction}.title`, { name: confirmName })"
      :description="t(`userAccounts.confirm.${confirmAction}.text`)"
      :confirm-label="t(`userAccounts.confirm.${confirmAction}.button`)"
      :loading="confirmLoading"
      :error="confirmError"
      @confirm="onConfirm"
    />
  </div>
</template>

<script setup lang="ts">
// Imports
import ConfirmModal from '~/components/common/ConfirmModal.vue'
import UserAccountFormModal from '~/components/user-account/UserAccountFormModal.vue'
import type { UserAccountFieldError } from '~/components/user-account/UserAccountFormModal.vue'
import UserAccountRow from '~/components/user-account/UserAccountRow.vue'
import type { ConfirmStatus } from '~/constant/ConfirmConstant'
import { USER_ACCOUNT_SEARCH_DELAY_MS } from '~/constant/UserAccountConstant'
import { useAuthStore } from '~/store/auth'
import { useUserAccountStore } from '~/store/userAccount'
import type { EmployeeResponse } from '~/types/employee'
import type { CreateUserAccountRequest, EmployeeAccount } from '~/types/userAccount'

// Constants
/** What the confirm dialog asks about; also its translation key: userAccounts.confirm.<action>. */
type ConfirmAction = 'reset' | 'disable' | 'disableOwn' | 'enable'

const { t, locale } = useI18n()
const toast = useToast()
const auth = useAuthStore()
const store = useUserAccountStore()

const SKELETON_ROWS = 4
const SUCCESS_TOAST_MS = 4000

const CONFIRM_LOOKS: Record<ConfirmAction, ConfirmStatus> = {
  reset: 'warning',
  disable: 'error',
  disableOwn: 'error',
  enable: 'info'
}

/** Timer of the search delay. Not reactive: nothing on screen depends on it. */
let searchTimer: ReturnType<typeof setTimeout> | undefined

// Hooks
onMounted(() => {
  void store.search('')
})

onBeforeUnmount(() => {
  clearTimeout(searchTimer)
})

// Refs
const searchText = ref('')

const formOpen = ref(false)
/** The account that gets a new password; null while creating one. */
const resetTarget = ref<EmployeeAccount | null>(null)
const formSaving = ref(false)
const formFieldErrors = ref<UserAccountFieldError[]>([])
const formBanner = ref<string | null>(null)

const confirmOpen = ref(false)
const confirmAction = ref<ConfirmAction>('disable')
const confirmTarget = ref<EmployeeAccount | null>(null)
/** The new password, waiting for the confirm dialog; emptied as soon as the dialog closes. */
const pendingPassword = ref('')
const confirmLoading = ref(false)
const confirmError = ref<string | null>(null)

// Computed
const confirmName = computed(() => confirmTarget.value ? nameOf(confirmTarget.value.employee) : '')

// Watchers
watch(searchText, (text) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    void store.search(text)
  }, USER_ACCOUNT_SEARCH_DELAY_MS)
})

watch(confirmOpen, (isOpen) => {
  if (!isOpen) pendingPassword.value = ''
})

// Functions
async function createAccount(employee: EmployeeResponse, values: CreateUserAccountRequest) {
  const isSaved = await saveForm(() => store.create(employee.id, values))
  if (!isSaved) return
  showSuccess(
    t('userAccounts.toast.created', { name: nameOf(employee) }),
    t('userAccounts.toast.createdText', { username: values.username })
  )
}

function onResetSubmit(newPassword: string) {
  if (!resetTarget.value) return
  openConfirm('reset', resetTarget.value)
  pendingPassword.value = newPassword
}

async function onConfirm() {
  if (!confirmTarget.value) return
  confirmLoading.value = true
  if (confirmAction.value === 'reset') {
    await resetPassword(confirmTarget.value)
  } else {
    await changeStatus(confirmTarget.value, confirmAction.value === 'enable')
  }
  confirmLoading.value = false
}

function onPageChange(page: number) {
  // UPagination counts from 1, the API from 0.
  void store.loadList(page - 1)
}

/** Problems go back to the form, which is still open under the dialog. */
async function resetPassword(target: EmployeeAccount) {
  const isSaved = await saveForm(() => store.resetPassword(target.employee.id, pendingPassword.value))
  confirmOpen.value = false
  if (isSaved) showSuccess(t('userAccounts.toast.reset', { name: nameOf(target.employee) }))
}

/** Problems show inside the dialog, so the person can try again or cancel. */
async function changeStatus(target: EmployeeAccount, enabled: boolean) {
  confirmError.value = null
  try {
    await store.changeStatus(target.employee.id, enabled)
    confirmOpen.value = false
    const name = nameOf(target.employee)
    showSuccess(enabled ? t('userAccounts.toast.enabled', { name }) : t('userAccounts.toast.disabled', { name }))
  } catch (error) {
    confirmError.value = t(userAccountStatusErrorKey(toProblem(error)))
  }
}

/** Runs the form's request. True when it worked (the form closes); on failure the form shows what went wrong. */
async function saveForm(request: () => Promise<void>): Promise<boolean> {
  formSaving.value = true
  formBanner.value = null
  formFieldErrors.value = []
  try {
    await request()
    formOpen.value = false
    return true
  } catch (error) {
    const keys = userAccountSaveErrorKeys(toProblem(error))
    formFieldErrors.value = keys.fields.map(field => ({ name: field.name, message: t(field.messageKey) }))
    formBanner.value = keys.bannerKey ? t(keys.bannerKey) : null
    return false
  } finally {
    formSaving.value = false
  }
}

/** null opens "Create account"; an account opens "Reset password" for it. */
function openForm(target: EmployeeAccount | null) {
  resetTarget.value = target
  formFieldErrors.value = []
  formBanner.value = null
  formOpen.value = true
  if (!target) void store.loadEmployeesWithoutLogin()
}

function openConfirm(action: ConfirmAction, target: EmployeeAccount) {
  confirmAction.value = action
  confirmTarget.value = target
  confirmError.value = null
  confirmOpen.value = true
}

function clearSearch() {
  searchText.value = ''
}

/** Turning off your own account locks you out, so the dialog says it. */
function isOwnAccount(row: EmployeeAccount): boolean {
  return auth.session?.employee.id === row.employee.id
}

function nameOf(employee: EmployeeResponse): string {
  return pickLocalizedName(employee.fullName, employee.fullNameEn, locale.value)
}

function showSuccess(title: string, description?: string) {
  toast.add({ title, description, color: 'success', icon: 'i-lucide-circle-check', duration: SUCCESS_TOAST_MS })
}
</script>
