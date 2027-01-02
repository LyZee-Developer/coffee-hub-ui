<!--
  Create / edit form for an employee (contract Phase 4, EmployeeRequest), in three groups:
  personal details, contact, and work (role, branches, dates).
  Checks the contract's rules before sending; the page shows server errors through `serverErrors` and `banner`.
  A new employee gets no role (owner's choice 2026-12-24); it can be given later, so only the edit form has the role.
  An OWNER works in every branch, so the branch picker is replaced by a note when the role is OWNER.
-->
<template>
  <UModal
    :open="open"
    :title="mode === 'create' ? t('employees.form.createTitle') : t('employees.form.editTitle')"
    :description="mode === 'create' ? t('employees.form.createDescription') : t('employees.form.description')"
    :dismissible="!saving"
    :ui="{ content: 'sm:max-w-2xl' }"
    @update:open="value => emit('update:open', value)"
  >
    <template #body>
      <UForm
        :id="FORM_ID"
        ref="form"
        :state="state"
        :validate="validate"
        :validate-on="['blur']"
        class="flex flex-col gap-6"
        @submit="onSubmit"
      >
        <UAlert
          v-if="banner"
          role="alert"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="banner"
        />
        <UAlert
          v-if="optionsStatus === 'error'"
          role="alert"
          color="warning"
          variant="subtle"
          icon="i-lucide-triangle-alert"
          :title="t('employees.form.optionsFailed')"
          :actions="[{ label: t('common.tryAgain'), color: 'neutral', variant: 'soft', onClick: () => emit('retry-options') }]"
        />

        <!-- Personal details -->
        <fieldset class="flex flex-col gap-4">
          <legend class="mb-3 text-sm font-medium text-highlighted">
            {{ t('employees.form.personal') }}
          </legend>

          <PhotoPicker
            v-model="photo"
            :current-url="employee ? employeePhotoUrl(employee) : undefined"
            :name="state.fullNameEn || state.fullName"
            :disabled="saving"
          />

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField
              :label="t('employees.fields.fullName')"
              :hint="t('employees.form.required')"
              name="fullName"
            >
              <UInput
                v-model="state.fullName"
                :maxlength="EMPLOYEE_MAX_LENGTH.fullName"
                :placeholder="t('employees.form.fullNamePlaceholder')"
                class="w-full"
              />
            </UFormField>

            <UFormField
              :label="t('employees.fields.fullNameEn')"
              name="fullNameEn"
            >
              <UInput
                v-model="state.fullNameEn"
                :maxlength="EMPLOYEE_MAX_LENGTH.fullNameEn"
                :placeholder="t('employees.form.fullNameEnPlaceholder')"
                class="w-full"
              />
            </UFormField>
          </div>

          <UFormField
            :label="t('employees.fields.gender')"
            :hint="t('employees.form.required')"
            name="gender"
          >
            <URadioGroup
              v-model="state.gender"
              :items="genderItems"
              orientation="horizontal"
            />
          </UFormField>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField
              :label="t('employees.fields.dateOfBirth')"
              name="dateOfBirth"
            >
              <DateInput
                v-model="state.dateOfBirth"
                :label="t('employees.fields.dateOfBirth')"
                :max="latestBirthDate"
                :open-at="usualBirthDate"
              />
            </UFormField>

            <UFormField
              :label="t('employees.fields.cardIdentityNo')"
              name="cardIdentityNo"
            >
              <DigitInput
                v-model="state.cardIdentityNo"
                :format="formatIdCard"
                :placeholder="t('employees.form.cardPlaceholder')"
                class="w-full"
              />
            </UFormField>
          </div>
        </fieldset>

        <!-- Contact -->
        <fieldset class="flex flex-col gap-4">
          <legend class="mb-3 text-sm font-medium text-highlighted">
            {{ t('employees.form.contact') }}
          </legend>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField
              :label="t('employees.fields.phone1')"
              name="phone1"
            >
              <DigitInput
                v-model="state.phone1"
                :format="formatPhone"
                :placeholder="t('employees.form.phonePlaceholder')"
                class="w-full"
              />
            </UFormField>

            <UFormField
              :label="t('employees.fields.phone2')"
              name="phone2"
            >
              <DigitInput
                v-model="state.phone2"
                :format="formatPhone"
                :placeholder="t('employees.form.phonePlaceholder')"
                class="w-full"
              />
            </UFormField>
          </div>

          <UFormField
            :label="t('employees.fields.address')"
            name="address"
          >
            <UTextarea
              v-model="state.address"
              :maxlength="EMPLOYEE_MAX_LENGTH.address"
              :rows="2"
              autoresize
              :placeholder="t('employees.form.addressPlaceholder')"
              class="w-full"
            />
          </UFormField>
        </fieldset>

        <!-- Work -->
        <fieldset class="flex flex-col gap-4">
          <legend class="mb-3 text-sm font-medium text-highlighted">
            {{ t('employees.form.work') }}
          </legend>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField
              v-if="mode === 'edit'"
              :label="t('employees.fields.role')"
              name="roleId"
            >
              <!-- A role is optional: the x takes it away again. -->
              <USelectMenu
                v-model="state.roleId"
                :clear="{ 'aria-label': t('employees.form.clearRole') }"
                :items="roleItems"
                value-key="id"
                :search-input="false"
                :loading="optionsStatus === 'loading'"
                :placeholder="t('employees.form.rolePlaceholder')"
                class="w-full"
              />
            </UFormField>

            <UFormField
              :label="t('employees.fields.jobTitle')"
              name="jobTitle"
              :class="{ 'sm:col-span-2': mode === 'create' }"
            >
              <UInput
                v-model="state.jobTitle"
                :maxlength="EMPLOYEE_MAX_LENGTH.jobTitle"
                :placeholder="t('employees.form.jobTitlePlaceholder')"
                class="w-full"
              />
            </UFormField>
          </div>

          <UAlert
            v-if="isOwnerRoleChosen"
            color="info"
            variant="subtle"
            icon="i-lucide-store"
            :title="t('employees.form.ownerBranches')"
          />
          <UFormField
            v-else
            :label="t('employees.fields.branches')"
            :hint="t('employees.form.required')"
            name="branchIds"
          >
            <!-- No active branch exists yet: say so instead of showing an empty picker. -->
            <UAlert
              v-if="hasNoBranches"
              color="warning"
              variant="subtle"
              icon="i-lucide-store"
              :title="t('employees.form.noBranchesTitle')"
              :description="t('employees.form.noBranchesText')"
              :actions="[{ label: t('employees.form.goToBranches'), color: 'neutral', variant: 'soft', icon: 'i-lucide-arrow-right', to: BRANCH_SETTINGS_PATH }]"
            />
            <USelectMenu
              v-else
              v-model="state.branchIds"
              :items="branchItems"
              value-key="id"
              multiple
              :loading="optionsStatus === 'loading'"
              :placeholder="t('employees.form.branchesPlaceholder')"
              class="w-full"
            />
          </UFormField>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField
              :label="t('employees.fields.hireDate')"
              :hint="mode === 'create' ? t('employees.form.required') : undefined"
              name="hireDate"
            >
              <DateInput
                v-model="state.hireDate"
                :label="t('employees.fields.hireDate')"
              />
            </UFormField>

            <UFormField
              :label="t('employees.fields.endDate')"
              :help="t('employees.form.endDateHelp')"
              name="endDate"
            >
              <DateInput
                v-model="state.endDate"
                :label="t('employees.fields.endDate')"
                :min="state.hireDate || undefined"
                :open-at="state.hireDate || undefined"
              />
            </UFormField>
          </div>
        </fieldset>
      </UForm>
    </template>

    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          :label="t('employees.form.cancel')"
          :disabled="saving"
          @click="emit('update:open', false)"
        />
        <UButton
          type="submit"
          :form="FORM_ID"
          color="primary"
          :loading="saving"
          :label="mode === 'create' ? t('employees.form.create') : t('employees.form.save')"
        />
      </div>
    </template>
  </UModal>
</template>

<script lang="ts">
import type { FormError } from '@nuxt/ui'
import DateInput from '~/components/common/DateInput.vue'
import DigitInput from '~/components/common/DigitInput.vue'
import PhotoPicker from '~/components/common/PhotoPicker.vue'
import { EMPLOYEE_GENDERS, EMPLOYEE_MAX_LENGTH } from '~/constant/EmployeeConstant'
import type { RoleSummary } from '~/types/auth'
import type { BranchSummary } from '~/types/branch'
import type { EmployeeGender, EmployeeRequest, EmployeeResponse } from '~/types/employee'
import type { PhotoChange } from '~/types/file'
import type { EmployeeLoadStatus } from '~/store/employee'

export type EmployeeFormMode = 'create' | 'edit'

export interface EmployeeFieldError {
  name: keyof EmployeeFormValues
  message: string
}

/** What the inputs hold: text inputs use '' for "empty", date inputs use 'YYYY-MM-DD' or ''. */
interface EmployeeFormValues {
  fullName: string
  fullNameEn: string
  gender: EmployeeGender | undefined
  dateOfBirth: string
  cardIdentityNo: string
  phone1: string
  phone2: string
  address: string
  jobTitle: string
  hireDate: string
  endDate: string
  roleId: number | undefined
  branchIds: number[]
}
</script>

<script setup lang="ts">
// Constants
const props = defineProps<{
  open: boolean
  mode: EmployeeFormMode
  employee: EmployeeResponse | null
  roleOptions: RoleSummary[]
  branchOptions: BranchSummary[]
  optionsStatus: EmployeeLoadStatus
  saving: boolean
  serverErrors: EmployeeFieldError[]
  banner: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  /** `photo` is what to do with the photo; it is saved after the employee, with its own request. */
  'submit': [values: EmployeeRequest, photo: PhotoChange]
  'retry-options': []
}>()

const { t, locale } = useI18n()
const form = useTemplateRef('form')

const FORM_ID = 'employee-form'
const USUAL_AGE_YEARS = 25
const MONTHS_PER_YEAR = 12
/** Where branches are created (Settings > Branch). */
const BRANCH_SETTINGS_PATH = '/settings/branch'

// Refs
const state = reactive<EmployeeFormValues>(emptyValues())
const photo = ref<PhotoChange>()

// Computed
const genderItems = computed(() => EMPLOYEE_GENDERS.map(gender => ({ value: gender.value, label: t(gender.labelKey) })))

const roleItems = computed(() => props.roleOptions.map(role => ({
  id: role.id,
  label: pickLocalizedName(role.name, role.nameEn, locale.value)
})))

const branchItems = computed(() => props.branchOptions.map(branch => ({
  id: branch.id,
  label: `${branch.code} · ${pickLocalizedName(branch.name, branch.nameEn, locale.value)}`
})))

/** An owner works in every branch (contract Phase 4: branchIds is ignored for OWNER). */
const isOwnerRoleChosen = computed(() => {
  const chosenRole = props.roleOptions.find(role => role.id === state.roleId)
  return isOwner(chosenRole?.code)
})

/** True once the branches have loaded and none is active, so there is nothing to choose. */
const hasNoBranches = computed(() => props.optionsStatus === 'ready' && props.branchOptions.length === 0)

/** The date of birth must be in the past, so yesterday is the latest allowed. */
const latestBirthDate = computed(() => toIsoDate(addDays(new Date(), -1)))

/** The birth calendar opens about here, so nobody has to go back from this year. */
const usualBirthDate = computed(() => toIsoDate(addMonths(new Date(), -USUAL_AGE_YEARS * MONTHS_PER_YEAR)))

// Watchers
watch(() => props.open, (isOpen) => {
  if (!isOpen) return
  Object.assign(state, props.employee ? toFormValues(props.employee) : emptyValues())
  photo.value = undefined
  form.value?.clear()
})

watch(() => props.serverErrors, (errors) => {
  form.value?.setErrors(errors.map(error => ({ name: error.name, message: error.message })))
})

// Functions
function onSubmit() {
  emit('submit', toRequest(state), photo.value)
}

function validate(values: Partial<EmployeeFormValues>): FormError[] {
  const errors: FormError[] = []

  if (!values.fullName?.trim()) {
    errors.push({ name: 'fullName', message: t('employees.form.errors.fullNameRequired') })
  }
  if (!values.gender) {
    errors.push({ name: 'gender', message: t('employees.form.errors.genderRequired') })
  }
  if (values.dateOfBirth && values.dateOfBirth > latestBirthDate.value) {
    errors.push({ name: 'dateOfBirth', message: t('employees.errors.birthNotPast') })
  }
  if (!isOwnerRoleChosen.value && (values.branchIds?.length ?? 0) === 0) {
    errors.push({ name: 'branchIds', message: t('employees.form.errors.branchesRequired') })
  }
  // Only for new employees (owner's choice 2026-12-31): older ones may have no hire date and must stay editable.
  if (props.mode === 'create' && !values.hireDate) {
    errors.push({ name: 'hireDate', message: t('employees.form.errors.hireDateRequired') })
  }
  // 'YYYY-MM-DD' text sorts the same way as the dates it holds.
  if (values.hireDate && values.endDate && values.endDate < values.hireDate) {
    errors.push({ name: 'endDate', message: t('employees.errors.endBeforeHire') })
  }

  return errors
}

function emptyValues(): EmployeeFormValues {
  return {
    fullName: '',
    fullNameEn: '',
    gender: undefined,
    dateOfBirth: '',
    cardIdentityNo: '',
    phone1: '',
    phone2: '',
    address: '',
    jobTitle: '',
    hireDate: '',
    endDate: '',
    roleId: undefined,
    branchIds: []
  }
}

function toFormValues(employee: EmployeeResponse): EmployeeFormValues {
  return {
    fullName: employee.fullName,
    fullNameEn: employee.fullNameEn ?? '',
    gender: employee.gender,
    dateOfBirth: employee.dateOfBirth ?? '',
    cardIdentityNo: formatSavedIdCard(employee.cardIdentityNo) ?? '',
    phone1: formatSavedPhone(employee.phone1) ?? '',
    phone2: formatSavedPhone(employee.phone2) ?? '',
    address: employee.address ?? '',
    jobTitle: employee.jobTitle ?? '',
    hireDate: employee.hireDate ?? '',
    endDate: employee.endDate ?? '',
    roleId: employee.role?.id,
    branchIds: employee.branches.map(branch => branch.id)
  }
}

/** Only called after validate() passed, so gender is set. */
function toRequest(values: EmployeeFormValues): EmployeeRequest {
  return {
    fullName: values.fullName.trim(),
    fullNameEn: values.fullNameEn.trim() || null,
    gender: values.gender as EmployeeGender,
    dateOfBirth: values.dateOfBirth || null,
    cardIdentityNo: toSavedIdCard(values.cardIdentityNo),
    phone1: values.phone1.trim() || null,
    phone2: values.phone2.trim() || null,
    address: values.address.trim() || null,
    jobTitle: values.jobTitle.trim() || null,
    hireDate: values.hireDate || null,
    endDate: values.endDate || null,
    // No role is sent as null. On edit the current role must be sent, or the server takes it away.
    roleId: values.roleId ?? null,
    // The server ignores branches for an owner; send none so the request says what will be saved.
    branchIds: isOwnerRoleChosen.value ? [] : [...values.branchIds]
  }
}
</script>
