<!--
  Create or edit a permission (permission-api-design.md, 4.3 and 4.4): code and description.
  The code can only be typed when creating; other rows point to it, so it never changes.
  Presentational: it checks the rules and emits; the parent component saves and passes errors back.
-->
<template>
  <UModal
    :open="open"
    :title="permission ? t('permissions.form.editTitle') : t('permissions.form.createTitle')"
    :description="t('permissions.form.description')"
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
          :label="t('permissions.fields.code')"
          :help="permission ? t('permissions.form.codeLocked') : t('permissions.form.codeHelp')"
          name="code"
          required
        >
          <UInput
            v-model="state.code"
            :maxlength="PERMISSION_MAX_LENGTH.code"
            :placeholder="t('permissions.form.codePlaceholder')"
            :disabled="permission !== null"
            autocapitalize="none"
            spellcheck="false"
            class="w-full"
            :ui="{ base: 'lowercase' }"
          />
        </UFormField>

        <UFormField
          :label="t('permissions.fields.description')"
          name="description"
          required
        >
          <UInput
            v-model="state.description"
            :maxlength="PERMISSION_MAX_LENGTH.description"
            :placeholder="t('permissions.form.descriptionPlaceholder')"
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
          :label="permission ? t('permissions.form.save') : t('permissions.form.create')"
        />
      </div>
    </template>
  </UModal>
</template>

<script lang="ts">
import type { FormError } from '@nuxt/ui'
import { PERMISSION_CODE_MIN_LENGTH, PERMISSION_MAX_LENGTH } from '~/constant/PermissionConstant'
import type { PermissionCreateRequest, PermissionResponse } from '~/types/permission'
import type { PermissionFormField } from '~/utils/PermissionErrorUtils'
import type { PermissionCodeProblem } from '~/utils/PermissionListUtils'

export interface PermissionFieldError {
  name: PermissionFormField
  message: string
}

interface PermissionFormValues {
  code: string
  description: string
}
</script>

<script setup lang="ts">
// Constants
const props = defineProps<{
  open: boolean
  /** The permission being edited; null when creating. */
  permission: PermissionResponse | null
  saving: boolean
  serverErrors: PermissionFieldError[]
  banner: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'submit': [values: PermissionCreateRequest]
}>()

const { t } = useI18n()
const form = useTemplateRef('form')

const FORM_ID = 'permission-form'

/** Message key for each reason a code is refused. */
const CODE_MESSAGE_KEYS: Record<PermissionCodeProblem, string> = {
  required: 'permissions.errors.codeRequired',
  tooShort: 'permissions.errors.codeTooShort',
  badCharacters: 'permissions.errors.codeInvalid'
}

// Refs
const state = reactive<PermissionFormValues>({ code: '', description: '' })

// Watchers
watch(() => props.open, (isOpen) => {
  if (!isOpen) return
  state.code = props.permission?.code ?? ''
  state.description = props.permission?.description ?? ''
  form.value?.clear()
})

watch(() => props.serverErrors, (errors) => {
  form.value?.setErrors(errors.map(error => ({ name: error.name, message: error.message })))
})

// Functions
function onSubmit() {
  emit('submit', {
    code: normalizePermissionCode(state.code),
    description: state.description.trim()
  })
}

function validate(values: Partial<PermissionFormValues>): FormError[] {
  const errors: FormError[] = []
  const codeProblem = permissionCodeProblem(values.code ?? '')
  if (codeProblem) {
    errors.push({ name: 'code', message: t(CODE_MESSAGE_KEYS[codeProblem], { min: PERMISSION_CODE_MIN_LENGTH }) })
  }
  if (!values.description?.trim()) {
    errors.push({ name: 'description', message: t('permissions.errors.descriptionRequired') })
  }
  return errors
}
</script>
