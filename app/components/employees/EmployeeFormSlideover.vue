<!--
  Add / edit employee slide-over (480px from the right, full screen below 640px), plus the "Employee added"
  state that shows the temporary password once.
  The temporary password lives only in this component's form state: emitted once with `submit`, shown once
  after the create succeeds, and cleared on Done, Add another, close, Escape and unmount.
  Presentational: props in, events out. Server field errors come in through `errors`, other errors through `banner`.
  Spec: docs/features/02-employee-management/ui-spec.md sections 4.2, 5, 11, 11a.
-->
<template>
  <USlideover
    :open="open"
    side="right"
    :title="title"
    :description="description"
    :dismissible="!isSubmitting"
    :close="isSubmitting ? false : { size: 'sm' }"
    :content="{ onOpenAutoFocus, onInteractOutside }"
    :ui="{ content: 'max-h-dvh sm:max-w-120 sm:border-s sm:border-default', footer: 'max-sm:pb-[max(1rem,env(safe-area-inset-bottom))]' }"
    @update:open="onOpenChange"
  >
    <template #body>
      <!-- Created: one-time reveal -->
      <div v-if="isCreated">
        <UIcon
          name="i-lucide-circle-check"
          aria-hidden="true"
          class="size-5 text-success"
        />
        <h2
          ref="createdHeading"
          tabindex="-1"
          class="mt-3 text-base font-medium text-highlighted outline-none"
        >
          {{ t('employees.form.createdHeading', { name: createdName }) }}
        </h2>
        <p class="mt-1 text-sm text-muted">
          {{ t('employees.form.createdMessage', { name: createdName }) }}
        </p>
        <TemporaryPasswordReveal
          :password="state.temporaryPassword"
          :employee-name="createdName"
          :email="state.email.trim()"
          class="mt-6"
        />
      </div>

      <!-- Form -->
      <UForm
        v-else
        :id="formId"
        ref="form"
        :state="state"
        :validate="validate"
        :validate-on="validateOn"
        :disabled="isSubmitting"
        novalidate
        class="flex flex-col gap-5"
        @submit="onSubmit"
        @error="onError"
      >
        <div
          aria-live="polite"
          class="empty:hidden"
        >
          <UAlert
            v-if="banner"
            role="alert"
            color="error"
            variant="subtle"
            icon="i-lucide-circle-alert"
            :title="banner"
            class="motion-safe:animate-fade-in"
          />
        </div>

        <UFormField
          :label="t('employees.form.fullName')"
          name="fullName"
          size="lg"
          eager-validation
        >
          <UInput
            v-model="state.fullName"
            name="fullName"
            variant="soft"
            size="lg"
            autocomplete="off"
            maxlength="150"
            class="w-full"
            :ui="{ base: 'sm:text-sm/5' }"
          />
          <template #error="{ error }">
            <span
              v-if="typeof error === 'string' && error"
              :class="errorClass"
            >
              <UIcon
                name="i-lucide-circle-alert"
                class="mt-px size-3.5 shrink-0"
              />
              {{ error }}
            </span>
          </template>
        </UFormField>

        <UFormField
          :label="t('employees.form.email')"
          name="email"
          size="lg"
          eager-validation
        >
          <UInput
            v-model="state.email"
            name="email"
            type="email"
            variant="soft"
            size="lg"
            :placeholder="t('employees.form.emailPlaceholder')"
            autocomplete="off"
            autocapitalize="none"
            inputmode="email"
            spellcheck="false"
            maxlength="254"
            :aria-describedby="emailHelpId"
            class="w-full"
            :ui="{ base: 'sm:text-sm/5' }"
          />
          <p
            :id="emailHelpId"
            class="mt-1 text-caption text-muted"
          >
            {{ emailHelper }}
          </p>
          <template #error="{ error }">
            <span
              v-if="typeof error === 'string' && error"
              :class="errorClass"
            >
              <UIcon
                name="i-lucide-circle-alert"
                class="mt-px size-3.5 shrink-0"
              />
              {{ error }}
            </span>
          </template>
        </UFormField>

        <UFormField
          :label="t('employees.form.phoneOptional')"
          name="phone"
          size="lg"
        >
          <UInput
            v-model="state.phone"
            name="phone"
            type="tel"
            variant="soft"
            size="lg"
            autocomplete="off"
            inputmode="tel"
            maxlength="32"
            class="w-full"
            :ui="{ base: 'sm:text-sm/5' }"
          />
          <template #error="{ error }">
            <span
              v-if="typeof error === 'string' && error"
              :class="errorClass"
            >
              <UIcon
                name="i-lucide-circle-alert"
                class="mt-px size-3.5 shrink-0"
              />
              {{ error }}
            </span>
          </template>
        </UFormField>

        <!-- Role: read-only text on the owner's own record (not a disabled control) -->
        <div v-if="isSelf">
          <p class="text-caption font-medium text-default">
            {{ t('employees.form.role') }}
          </p>
          <p class="mt-2 text-sm text-default">
            {{ t(EMPLOYEE_ROLE_LABELS.OWNER) }}
          </p>
        </div>
        <UFormField
          v-else
          name="role"
          size="lg"
        >
          <URadioGroup
            v-model="state.role"
            name="role"
            :legend="t('employees.form.role')"
            orientation="horizontal"
            :items="roleItems"
            :ui="{ legend: 'mb-2 text-caption font-medium text-default', fieldset: 'gap-x-6', label: 'text-sm font-normal' }"
          />
          <template #error="{ error }">
            <span
              v-if="typeof error === 'string' && error"
              :class="errorClass"
            >
              <UIcon
                name="i-lucide-circle-alert"
                class="mt-px size-3.5 shrink-0"
              />
              {{ error }}
            </span>
          </template>
        </UFormField>

        <!-- Branches: owners use every branch -->
        <div v-if="isSelf">
          <p class="text-caption font-medium text-default">
            {{ t('employees.form.branches') }}
          </p>
          <p class="mt-2 text-sm text-muted">
            {{ t('employees.form.ownerAllBranches') }}
          </p>
        </div>
        <UFormField
          v-else
          name="branchIds"
          size="lg"
        >
          <template #default="{ error }">
            <p
              aria-hidden="true"
              class="mb-2 text-caption font-medium text-default"
            >
              {{ t('employees.form.branches') }}
            </p>
            <p
              v-if="branchItems.length === 0"
              class="text-sm text-muted"
            >
              {{ t('employees.form.noOpenBranches') }}
            </p>
            <template v-else>
              <UCheckboxGroup
                v-model="state.branchIds"
                name="branchIds"
                :legend="t('employees.form.branches')"
                value-key="id"
                :items="branchItems"
                :ui="{
                  legend: 'sr-only',
                  fieldset: 'max-h-56 flex-col gap-0 overflow-y-auto overscroll-contain rounded-md border border-default',
                  item: 'min-h-9 items-center border-b border-muted px-3 py-2 last:border-b-0 hover:bg-muted motion-safe:transition-colors',
                  label: 'text-sm font-normal',
                  wrapper: 'flex items-center gap-2'
                }"
              >
                <template #label="{ item }">
                  {{ item.label }}
                  <UBadge
                    v-if="item.closed"
                    color="neutral"
                    variant="soft"
                    :label="t('employees.form.branchClosed')"
                    class="ms-2"
                  />
                </template>
              </UCheckboxGroup>
              <div class="mt-1 flex items-start justify-between gap-3">
                <p
                  v-if="!error"
                  class="text-caption text-muted"
                >
                  {{ t('employees.form.selectAtLeastOne') }}
                </p>
                <UButton
                  v-if="openBranchIds.length > 1"
                  type="button"
                  color="neutral"
                  variant="link"
                  size="sm"
                  :label="t('employees.form.selectAll')"
                  :disabled="isSubmitting"
                  class="ms-auto -me-0.5 px-0.5 py-0 text-caption font-medium text-link hover:text-link hover:underline"
                  @click="onSelectAll"
                />
              </div>
            </template>
          </template>
          <template #error="{ error }">
            <span
              v-if="typeof error === 'string' && error"
              :class="errorClass"
            >
              <UIcon
                name="i-lucide-circle-alert"
                class="mt-px size-3.5 shrink-0"
              />
              {{ error }}
            </span>
          </template>
        </UFormField>

        <TemporaryPasswordField
          v-if="mode === 'add'"
          v-model="state.temporaryPassword"
          :label="t('employees.form.temporaryPassword')"
          :disabled="isSubmitting"
          :helper="t('employees.form.temporaryPasswordHelper')"
        />

        <!-- Account: read-only, edit of someone else only -->
        <section
          v-if="mode === 'edit' && employee && !isSelf"
          aria-labelledby="employee-account-heading"
          class="border-t border-default pt-5"
        >
          <h3
            id="employee-account-heading"
            class="text-caption font-medium text-default"
          >
            {{ t('employees.form.account') }}
          </h3>
          <dl class="mt-2 flex flex-col gap-2.5">
            <div class="flex gap-3">
              <dt class="w-24 shrink-0 text-caption leading-5 text-muted">
                {{ t('employees.form.status') }}
              </dt>
              <dd class="min-w-0">
                <EmployeeStatusChips
                  :active="employee.active"
                  :login="employee.login"
                />
              </dd>
            </div>
            <div class="flex gap-3">
              <dt class="w-24 shrink-0 text-caption leading-5 text-muted">
                {{ t('employees.form.lastSignIn') }}
              </dt>
              <dd class="min-w-0 text-sm text-default tabular-nums">
                {{ formatDateTime(employee.login.lastLoginAt) ?? t('employees.form.neverSignedIn') }}
              </dd>
            </div>
            <div class="flex gap-3">
              <dt class="w-24 shrink-0 text-caption leading-5 text-muted">
                {{ t('employees.form.added') }}
              </dt>
              <dd class="min-w-0 text-sm text-default tabular-nums">
                {{ formatShortDate(employee.createdAt) }}
              </dd>
            </div>
          </dl>
          <p class="mt-3 text-caption text-muted">
            {{ t('employees.form.accountHint') }}
          </p>
        </section>
      </UForm>

      <p
        class="sr-only"
        aria-live="polite"
      >
        {{ submittingAnnouncement }}
      </p>
    </template>

    <template #footer>
      <div
        v-if="isCreated"
        class="flex w-full gap-2 sm:w-auto"
      >
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          size="lg"
          :label="t('employees.form.addAnother')"
          class="flex-1 justify-center sm:flex-none"
          @click="onAddAnother"
        />
        <UButton
          type="button"
          color="primary"
          size="lg"
          :label="t('employees.form.done')"
          class="flex-1 justify-center text-base sm:flex-none"
          @click="close"
        />
      </div>
      <div
        v-else
        class="flex w-full gap-2 sm:w-auto"
      >
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          size="lg"
          :label="t('employees.form.cancel')"
          :disabled="isSubmitting"
          class="flex-1 justify-center sm:flex-none"
          @click="close"
        />
        <UTooltip
          :text="submitBlockedReason"
          :disabled="!submitBlockedReason"
        >
          <UButton
            type="submit"
            :form="formId"
            color="primary"
            size="lg"
            :label="submitLabel"
            :loading="isSubmitting"
            :aria-busy="isSubmitting || undefined"
            :aria-disabled="isSubmitting || !!submitBlockedReason || undefined"
            class="flex-1 justify-center text-base sm:flex-none"
            @click="onSubmitClick"
          />
        </UTooltip>
      </div>
    </template>
  </USlideover>
</template>

<script lang="ts">
import type { CreateEmployeeRequest, UpdateEmployeeRequest } from '~/types/employee'

export type EmployeeFormMode = 'add' | 'edit'
export type EmployeeFormStatus = 'idle' | 'submitting' | 'created'

export type EmployeeFormSubmit
  = | { mode: 'add', request: CreateEmployeeRequest }
    | { mode: 'edit', id: number, request: UpdateEmployeeRequest }

/** Server field errors keyed by request field name (`fullName`, `email`, `phone`, `role`, `branchIds`, `temporaryPassword`). */
export type EmployeeFormErrors = Partial<Record<keyof CreateEmployeeRequest, string>>
</script>

<script setup lang="ts">
// Imports
import type { FormError, FormErrorEvent, FormInputEvents, FormSubmitEvent } from '@nuxt/ui'
import type { BranchSummary } from '~/types/branch'
import type { EmployeeResponse } from '~/types/employee'
import EmployeeStatusChips from './EmployeeStatusChips.vue'
import TemporaryPasswordField from './TemporaryPasswordField.vue'
import TemporaryPasswordReveal from './TemporaryPasswordReveal.vue'

// Constants
const { t } = useI18n()

type AssignableRole = 'MANAGER' | 'CASHIER'

interface FormState {
  fullName: string
  email: string
  phone: string
  role: AssignableRole | undefined
  branchIds: number[]
  temporaryPassword: string
}

interface BranchItem {
  id: number
  label: string
  closed: boolean
  disabled: boolean
}

const props = withDefaults(defineProps<{
  open: boolean
  mode: EmployeeFormMode
  /** The record being edited (edit mode). */
  employee?: EmployeeResponse | null
  /** True when the record is the signed-in owner's own. */
  isSelf?: boolean
  /** The business's open (active) branches, e.g. `session.branches`. */
  branches: BranchSummary[]
  status?: EmployeeFormStatus
  errors?: EmployeeFormErrors
  banner?: string | null
}>(), {
  employee: null,
  isSelf: false,
  status: 'idle',
  errors: () => ({}),
  banner: null
})

const emit = defineEmits<{
  'update:open': [value: boolean]
  'submit': [payload: EmployeeFormSubmit]
  'add-another': []
}>()

// Simple something@something.tld check, as on the login form; the server decides the rest.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const errorClass = 'flex items-start gap-1 motion-safe:animate-fade-in'

const formId = useId()
const emailHelpId = useId()
const form = useTemplateRef('form')
const createdHeading = useTemplateRef('createdHeading')

// Hooks
onBeforeUnmount(() => {
  state.temporaryPassword = ''
})

// Refs
const state = reactive<FormState>(emptyState())
/** Values when the form opened; "Save changes" stays disabled until something differs. */
const initial = ref('')
const attempted = ref(false)

// Computed
const roleItems = computed<{ label: string, value: AssignableRole }[]>(() => [
  { label: t(EMPLOYEE_ROLE_LABELS.MANAGER), value: 'MANAGER' },
  { label: t(EMPLOYEE_ROLE_LABELS.CASHIER), value: 'CASHIER' }
])

const isSubmitting = computed(() => props.status === 'submitting')
const isCreated = computed(() => props.mode === 'add' && props.status === 'created')
const createdName = computed(() => state.fullName.trim())

const title = computed(() => {
  if (isCreated.value) return t('employees.form.titleCreated')
  if (props.mode === 'add') return t('employees.form.titleAdd')
  return props.isSelf ? t('employees.form.titleEditSelf') : t('employees.form.titleEdit')
})

const description = computed(() => {
  if (isCreated.value) return undefined
  if (props.mode === 'add') return t('employees.form.descriptionAdd')
  return props.isSelf ? t('employees.form.descriptionEditSelf') : t('employees.form.descriptionEdit')
})

const emailHelper = computed(() => {
  if (props.mode === 'add') return t('employees.form.emailHelperAdd')
  return props.isSelf ? t('employees.form.emailHelperEditSelf') : t('employees.form.emailHelperEdit')
})

const submitLabel = computed(() => {
  if (props.mode === 'add') return isSubmitting.value ? t('employees.form.submittingAdd') : t('employees.form.submitAdd')
  return isSubmitting.value ? t('employees.form.submittingEdit') : t('employees.form.submitEdit')
})

/** Read out by screen readers while the request runs. */
const submittingAnnouncement = computed(() => {
  if (!isSubmitting.value) return ''
  return props.mode === 'add' ? t('employees.form.announceAdding') : t('employees.form.announceSaving')
})

const openBranchIds = computed(() => props.branches.map(branch => branch.id))

/**
 * Open branches A-Z, then branches the employee is still assigned to that have closed (11a Q6): shown checked and
 * labelled "Closed"; once unchecked they can't be checked again (the API only keeps existing assignments).
 */
const branchItems = computed<BranchItem[]>(() => {
  const open = [...props.branches]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(branch => ({ id: branch.id, label: branch.name, closed: false, disabled: false }))
  const closed = (props.mode === 'edit' ? props.employee?.branches ?? [] : [])
    .filter(branch => !openBranchIds.value.includes(branch.id))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(branch => ({ id: branch.id, label: branch.name, closed: true, disabled: !state.branchIds.includes(branch.id) }))
  return [...open, ...closed]
})

const isDirty = computed(() => serialize() !== initial.value || !!state.temporaryPassword)

/** Why the primary button can't be used right now (shown as a tooltip), or '' when it can. */
const submitBlockedReason = computed(() => {
  if (!props.isSelf && branchItems.value.length === 0) return t('employees.form.blockedNoBranches')
  if (props.mode === 'edit' && !isDirty.value) return t('employees.form.blockedNoChange')
  return ''
})

const validateOn = computed<FormInputEvents[]>(() => (attempted.value ? ['input', 'change'] : []))

// Watchers
// Fill the form each time it opens; forget everything (incl. the password) when it closes.
watch(() => props.open, (isOpen) => {
  if (isOpen) resetForm()
  else clearForm()
}, { immediate: true })

// Server field errors (EMAIL_TAKEN, VALIDATION_FAILED) are shown on their fields.
watch(() => props.errors, (errors) => {
  const list = Object.entries(errors ?? {})
    .filter(([, message]) => !!message)
    .map(([name, message]) => ({ name, message: message as string }))
  if (!list.length) return
  attempted.value = true
  form.value?.setErrors(list)
  void focusField(list[0]?.name)
}, { deep: true })

// The reveal replaces the form: its heading is read first.
watch(createdHeading, (element) => {
  element?.focus({ preventScroll: true })
}, { flush: 'post' })

// Functions
function onOpenChange(value: boolean) {
  emit('update:open', value)
}

function onSubmitClick(event: MouseEvent) {
  // aria-disabled (not native disabled) keeps the button focusable for its tooltip; block the submit here.
  if (isSubmitting.value || submitBlockedReason.value) event.preventDefault()
}

function onSubmit(event: FormSubmitEvent<FormState>) {
  attempted.value = false
  const data = event.data
  const phone = data.phone.trim()
  const base = { fullName: data.fullName.trim(), email: data.email.trim(), phone: phone || null }

  if (props.mode === 'add') {
    emit('submit', {
      mode: 'add',
      request: { ...base, role: data.role as AssignableRole, branchIds: [...data.branchIds], temporaryPassword: data.temporaryPassword }
    })
    return
  }
  if (!props.employee) return
  emit('submit', {
    mode: 'edit',
    id: props.employee.id,
    // Owner records must send role OWNER and no branches (contract 3.5).
    request: props.isSelf
      ? { ...base, role: 'OWNER', branchIds: [] }
      : { ...base, role: data.role as AssignableRole, branchIds: [...data.branchIds] }
  })
}

async function onError(event: FormErrorEvent) {
  attempted.value = true
  await focusField(event.errors[0]?.name)
}

function onAddAnother() {
  clearForm()
  emit('add-another')
  void nextTick(() => focusField('fullName'))
}

function onSelectAll() {
  const keepClosed = state.branchIds.filter(id => !openBranchIds.value.includes(id))
  state.branchIds = [...openBranchIds.value, ...keepClosed]
}

function onOpenAutoFocus(event: Event) {
  // First field, not the close button (4.2).
  event.preventDefault()
  void nextTick(() => focusField('fullName'))
}

function onInteractOutside(event: Event) {
  // Outside click closes only a clean, idle form; Escape and the close button always work (except while saving).
  if (isSubmitting.value || isCreated.value || isDirty.value) event.preventDefault()
}

function close() {
  emit('update:open', false)
}

function validate(values: Partial<FormState>): FormError[] {
  const errors: FormError[] = []
  const email = values.email?.trim() ?? ''

  if (!values.fullName?.trim()) errors.push({ name: 'fullName', message: t('employees.validation.fullNameRequired') })

  if (!email) errors.push({ name: 'email', message: t('employees.validation.emailRequired') })
  else if (!EMAIL_PATTERN.test(email)) errors.push({ name: 'email', message: t('employees.validation.emailInvalid') })

  if (!props.isSelf) {
    if (!values.role) errors.push({ name: 'role', message: t('employees.validation.roleRequired') })
    if (!values.branchIds?.length) errors.push({ name: 'branchIds', message: t('employees.validation.branchRequired') })
  }

  if (props.mode === 'add') {
    const password = values.temporaryPassword ?? ''
    if (!password.trim()) errors.push({ name: 'temporaryPassword', message: t('employees.validation.passwordRequired') })
    else if (password.length < PASSWORD_MIN_LENGTH) errors.push({ name: 'temporaryPassword', message: t('employees.validation.passwordTooShort') })
    // Counted in bytes, not characters (contract 3.9a).
    else if (isPasswordTooLong(password)) errors.push({ name: 'temporaryPassword', message: t('employees.validation.passwordTooLong') })
  }

  return errors
}

async function focusField(name: string | undefined) {
  if (!name) return
  // UForm keeps inputs disabled until its submit handler ends; focus once they're enabled again.
  await nextTick()
  document.querySelector<HTMLElement>(`#${CSS.escape(formId)} [name="${name}"]:not([type="hidden"])`)?.focus()
}

function emptyState(): FormState {
  return { fullName: '', email: '', phone: '', role: undefined, branchIds: [], temporaryPassword: '' }
}

function resetForm() {
  const employee = props.mode === 'edit' ? props.employee : null
  Object.assign(state, emptyState(), employee
    ? {
        fullName: employee.fullName,
        email: employee.email,
        phone: employee.phone ?? '',
        role: employee.role === 'OWNER' ? undefined : employee.role,
        branchIds: employee.branches.map(branch => branch.id)
      }
    : {})
  attempted.value = false
  form.value?.clear()
  initial.value = serialize()
}

function clearForm() {
  Object.assign(state, emptyState())
  attempted.value = false
  form.value?.clear()
  initial.value = serialize()
}

/** Comparable snapshot of the editable fields (never includes the password). */
function serialize(): string {
  return JSON.stringify([state.fullName.trim(), state.email.trim(), state.phone.trim(), state.role, [...state.branchIds].sort((a, b) => a - b)])
}
</script>
