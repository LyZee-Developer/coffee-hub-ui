<!--
  Add or edit a role (role-api-requests.md, sections 3 and 4): Khmer name, English name, code and description.
  No request returns a role's description yet, so when editing the box starts empty and a note says it is replaced.
  Presentational: it checks the rules and emits; the parent component saves and passes errors back.
-->
<template>
  <UModal
    :open="open"
    :title="role ? t('roles.form.editTitle') : t('roles.form.createTitle')"
    :description="role ? t('roles.form.editText') : t('roles.form.createText')"
    :dismissible="!saving"
    :ui="{ content: 'sm:max-w-lg' }"
    @update:open="value => emit('update:open', value)"
  >
    <template #body>
      <UForm
        :id="FORM_ID"
        ref="form"
        :state="state"
        :validate="validate"
        :validate-on="['blur']"
        class="flex flex-col gap-4"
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

        <UFormField
          :label="t('roles.fields.name')"
          name="name"
          required
        >
          <UInput
            v-model="state.name"
            :maxlength="ROLE_MAX_LENGTH.name"
            :placeholder="t('roles.form.namePlaceholder')"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="t('roles.fields.nameEn')"
          name="nameEn"
        >
          <UInput
            v-model="state.nameEn"
            :maxlength="ROLE_MAX_LENGTH.nameEn"
            :placeholder="t('roles.form.nameEnPlaceholder')"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="t('roles.fields.code')"
          :help="isCodeLocked ? t('roles.form.codeLocked') : t('roles.form.codeHelp')"
          name="code"
          required
        >
          <UInput
            v-model="state.code"
            :maxlength="ROLE_MAX_LENGTH.code"
            :placeholder="t('roles.form.codePlaceholder')"
            :disabled="isCodeLocked"
            autocapitalize="characters"
            spellcheck="false"
            class="w-full"
            :ui="{ base: 'uppercase placeholder:normal-case' }"
          />
        </UFormField>

        <UAlert
          v-if="isFullAccessCode"
          color="warning"
          variant="subtle"
          icon="i-lucide-triangle-alert"
          :title="t('roles.form.fullAccessTitle')"
          :description="t('roles.form.fullAccessText')"
        />

        <UFormField
          :label="t('roles.fields.description')"
          :help="role ? t('roles.form.descriptionReplaced') : undefined"
          name="description"
        >
          <UTextarea
            v-model="state.description"
            :maxlength="ROLE_MAX_LENGTH.description"
            :rows="2"
            autoresize
            :placeholder="t('roles.form.descriptionPlaceholder')"
            class="w-full"
          />
        </UFormField>
      </UForm>
    </template>

    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          :label="t('permissions.form.cancel')"
          :disabled="saving"
          @click="emit('update:open', false)"
        />
        <UButton
          type="submit"
          :form="FORM_ID"
          color="primary"
          :loading="saving"
          :label="role ? t('roles.form.save') : t('roles.form.create')"
        />
      </div>
    </template>
  </UModal>
</template>

<script lang="ts">
import type { FormError } from '@nuxt/ui'
import { BUILT_IN_ROLE_CODES, ROLE_CODES_WITH_ALL_PERMISSIONS, ROLE_CODE_MIN_LENGTH, ROLE_MAX_LENGTH } from '~/constant/RoleConstant'
import type { RoleSummary } from '~/types/auth'
import type { RoleRequest } from '~/types/role'
import type { RoleFormField } from '~/utils/RoleErrorUtils'
import type { RoleCodeProblem } from '~/utils/RoleUtils'

export interface RoleFieldError {
  name: RoleFormField
  message: string
}

/** What the inputs hold; '' means empty. */
type RoleFormValues = Record<RoleFormField, string>
</script>

<script setup lang="ts">
// Constants
const props = defineProps<{
  open: boolean
  /** The role being edited; null when adding one. */
  role: RoleSummary | null
  saving: boolean
  serverErrors: RoleFieldError[]
  /** Already translated; null when there is no problem. */
  banner: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'submit': [values: RoleRequest]
}>()

const { t } = useI18n()
const form = useTemplateRef('form')

const FORM_ID = 'role-form'

/** Message key for each reason a code is refused. */
const CODE_MESSAGE_KEYS: Record<RoleCodeProblem, string> = {
  required: 'roles.errors.codeRequired',
  tooShort: 'roles.errors.codeTooShort',
  badCharacters: 'roles.errors.codeInvalid'
}

// Refs
const state = reactive<RoleFormValues>(emptyValues())

// Computed
const isCodeLocked = computed(() => props.role !== null && BUILT_IN_ROLE_CODES.includes(props.role.code))
/** Adding ADMIN or OWNER can't be undone, so the form says it before saving. */
const isFullAccessCode = computed(() => props.role === null && ROLE_CODES_WITH_ALL_PERMISSIONS.includes(normalizedCode()))

// Watchers
watch(() => props.open, (isOpen) => {
  if (!isOpen) return
  Object.assign(state, props.role ? toFormValues(props.role) : emptyValues())
  form.value?.clear()
})

watch(() => props.serverErrors, (errors) => {
  form.value?.setErrors(errors.map(error => ({ name: error.name, message: error.message })))
})

// Functions
function onSubmit() {
  emit('submit', {
    code: normalizedCode(),
    name: state.name.trim(),
    nameEn: state.nameEn.trim() || null,
    description: state.description.trim() || null
  })
}

function validate(values: Partial<RoleFormValues>): FormError[] {
  const errors: FormError[] = []
  if (!values.name?.trim()) {
    errors.push({ name: 'name', message: t('roles.errors.nameRequired') })
  }
  const codeProblem = roleCodeProblem(values.code ?? '')
  if (codeProblem) {
    errors.push({ name: 'code', message: t(CODE_MESSAGE_KEYS[codeProblem], { min: ROLE_CODE_MIN_LENGTH }) })
  }
  return errors
}

/** The code as the server saves it. */
function normalizedCode(): string {
  return state.code.trim().toUpperCase()
}

function toFormValues(role: RoleSummary): RoleFormValues {
  return { code: role.code, name: role.name, nameEn: role.nameEn ?? '', description: '' }
}

function emptyValues(): RoleFormValues {
  return { code: '', name: '', nameEn: '', description: '' }
}
</script>
