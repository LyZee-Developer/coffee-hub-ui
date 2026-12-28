<template>
  <UModal :open="open" :title="resetTarget ? t('userAccounts.form.resetTitle') : t('userAccounts.form.createTitle')"
    :description="resetTarget ? t('userAccounts.form.resetText', { name: nameOf(resetTarget.employee) }) : t('userAccounts.form.createText')"
    :dismissible="!saving" :ui="{ content: 'sm:max-w-lg' }" @update:open="value => emit('update:open', value)">
    <template #body>
      <UEmpty v-if="hasNoEmployees" icon="i-lucide-users" :title="t('userAccounts.form.noEmployeesTitle')"
        :description="t('userAccounts.form.noEmployeesText')"
        :actions="[{ label: t('userAccounts.form.openEmployees'), color: 'primary', variant: 'soft', to: '/employees' }]"
        variant="naked" />

      <UForm v-else :id="FORM_ID" ref="form" :state="state" :validate="validate" :validate-on="['blur', 'change']"
        class="flex flex-col gap-4" @submit="onSubmit">
        <UAlert v-if="banner" role="alert" color="error" variant="subtle" icon="i-lucide-circle-alert"
          :title="banner" />

        <template v-if="!resetTarget">
          <UAlert v-if="employeesStatus === 'error'" color="error" variant="subtle" icon="i-lucide-circle-alert"
            :title="t('userAccounts.form.employeesLoadFailed')"
            :actions="[{ label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: () => emit('reload-employees') }]" />
          <UFormField v-else :label="t('userAccounts.form.employee')" :help="t('userAccounts.form.employeeHelp')"
            name="employeeId" required>
            <USelectMenu v-model="state.employeeId" :items="employeeItems" value-key="id"
              :filter-fields="['label', 'description']"
              :search-input="{ placeholder: t('userAccounts.form.employeeSearch') }"
              :placeholder="t('userAccounts.form.employeePlaceholder')" :loading="employeesStatus === 'loading'"
              icon="i-lucide-user" class="w-full">
              <template #empty>
                {{ t('userAccounts.form.noEmployeeMatch') }}
              </template>
            </USelectMenu>
          </UFormField>

          <UFormField :label="t('userAccounts.form.username')" :help="t('userAccounts.form.usernameHelp')"
            name="username" required>
            <UInput v-model="state.username" :maxlength="USERNAME_MAX_LENGTH"
              :placeholder="t('userAccounts.form.usernamePlaceholder')" autocomplete="off" autocapitalize="none"
              spellcheck="false" class="w-full" />
          </UFormField>
        </template>

        <UFormField :label="resetTarget ? t('userAccounts.form.newPassword') : t('userAccounts.form.password')"
          name="password" required>
          <PasswordInput v-model="state.password" autocomplete="new-password"
            :placeholder="t('userAccounts.form.passwordPlaceholder')" />
        </UFormField>

        <UFormField :label="t('userAccounts.form.confirmPassword')" name="confirmPassword" required>
          <PasswordInput v-model="state.confirmPassword" autocomplete="new-password"
            :placeholder="t('userAccounts.form.confirmPasswordPlaceholder')" />
        </UFormField>
      </UForm>
    </template>

    <template v-if="!hasNoEmployees" #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton type="button" color="neutral" variant="ghost" :label="t('userAccounts.form.cancel')" :disabled="saving"
          @click="emit('update:open', false)" />
        <UButton type="submit" :form="FORM_ID" color="primary" :loading="saving"
          :label="resetTarget ? t('userAccounts.form.reset') : t('userAccounts.form.create')" />
      </div>
    </template>
  </UModal>
</template>

<script lang="ts">
import type { FormError } from '@nuxt/ui'
import PasswordInput from '~/components/settings/PasswordInput.vue'
import { USERNAME_MAX_LENGTH } from '~/constant/UserAccountConstant'
import type { EmployeeLoadStatus } from '~/store/employee'
import type { EmployeeResponse } from '~/types/employee'
import type { CreateUserAccountRequest, EmployeeAccount } from '~/types/userAccount'
import type { NewPasswordProblem } from '~/utils/PasswordRulesUtils'
import type { UserAccountFormField } from '~/utils/UserAccountErrorUtils'
import type { UsernameProblem } from '~/utils/UserAccountUtils'

export interface UserAccountFieldError {
  name: UserAccountFormField
  message: string
}

interface UserAccountFormValues {
  employeeId: number | undefined
  username: string
  password: string
  confirmPassword: string
}
</script>

<script setup lang="ts">
// Constants
const props = defineProps<{
  open: boolean
  /** The account that gets a new password; null when creating an account. */
  resetTarget: EmployeeAccount | null
  /** Active employees without an account. */
  employees: EmployeeResponse[]
  employeesStatus: EmployeeLoadStatus
  saving: boolean
  serverErrors: UserAccountFieldError[]
  /** Already translated; null when there is no problem. */
  banner: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'reload-employees': []
  'create': [employee: EmployeeResponse, values: CreateUserAccountRequest]
  'reset': [newPassword: string]
}>()

const { t, locale } = useI18n()
const form = useTemplateRef('form')

const FORM_ID = 'user-account-form'

/** Message key for each reason a username or password is refused. */
const USERNAME_MESSAGE_KEYS: Record<UsernameProblem, string> = {
  required: 'userAccounts.errors.usernameRequired',
  invalid: 'userAccounts.errors.usernameInvalid'
}
const PASSWORD_MESSAGE_KEYS: Record<NewPasswordProblem, string> = {
  required: 'userAccounts.errors.passwordRequired',
  tooShort: 'userAccounts.errors.passwordTooShort',
  tooLong: 'userAccounts.errors.passwordTooLong',
  tooManyBytes: 'userAccounts.errors.passwordTooManyBytes',
  sameAsUsername: 'userAccounts.errors.passwordSameAsUsername'
}

// Refs
const state = reactive<UserAccountFormValues>(emptyValues())

// Computed
const hasNoEmployees = computed(() =>
  props.resetTarget === null && props.employeesStatus === 'ready' && props.employees.length === 0)

const employeeItems = computed(() => props.employees.map(employee => ({
  id: employee.id,
  label: nameOf(employee),
  description: [employee.employeeCode, employee.jobTitle].filter(Boolean).join(' · ')
})))

// Watchers
// Emptied on open and on close, so a typed password never stays in memory behind a closed form.
watch(() => props.open, () => {
  Object.assign(state, emptyValues())
  form.value?.clear()
})

watch(() => props.serverErrors, (errors) => {
  form.value?.setErrors(errors.map(error => ({ name: error.name, message: error.message })))
})

// Functions
function onSubmit() {
  if (props.resetTarget) {
    emit('reset', state.password)
    return
  }
  const employee = props.employees.find(item => item.id === state.employeeId)
  if (!employee) return
  emit('create', employee, { username: normalizeUsername(state.username), password: state.password })
}

function validate(): FormError[] {
  return [...(props.resetTarget ? [] : accountErrors()), ...passwordErrors()]
}

/** The two fields that only a new account has. */
function accountErrors(): FormError[] {
  const errors: FormError[] = []
  if (state.employeeId === undefined) {
    errors.push({ name: 'employeeId', message: t('userAccounts.errors.employeeRequired') })
  }
  const problem = usernameProblem(state.username)
  if (problem) errors.push({ name: 'username', message: t(USERNAME_MESSAGE_KEYS[problem]) })
  return errors
}

function passwordErrors(): FormError[] {
  const errors: FormError[] = []
  const username = props.resetTarget?.account.username ?? normalizeUsername(state.username)
  const problem = newPasswordProblem(state.password, username)
  if (problem) errors.push({ name: 'password', message: t(PASSWORD_MESSAGE_KEYS[problem]) })

  if (state.confirmPassword === '') {
    errors.push({ name: 'confirmPassword', message: t('userAccounts.errors.confirmRequired') })
  } else if (state.confirmPassword !== state.password) {
    errors.push({ name: 'confirmPassword', message: t('userAccounts.errors.mismatch') })
  }
  return errors
}

function nameOf(employee: EmployeeResponse): string {
  return pickLocalizedName(employee.fullName, employee.fullNameEn, locale.value)
}

function emptyValues(): UserAccountFormValues {
  return { employeeId: undefined, username: '', password: '', confirmPassword: '' }
}
</script>
