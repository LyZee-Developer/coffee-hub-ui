<!--
  Create a permission group, or change what is in one (permission-item-api-design.md, 3.2).
  Creating: the main permission is a new one (code and description) or one that already exists.
  Editing: only the ticks change; the main permission itself is edited in Settings > Permissions.
  Presentational: it checks the rules and emits; the parent component saves and passes errors back.
-->
<template>
  <UModal
    :open="open"
    :title="group ? t('permissionGroups.form.editTitle') : t('permissionGroups.form.createTitle')"
    :description="t('permissionGroups.form.description')"
    :dismissible="!saving"
    :ui="{ content: 'sm:max-w-lg' }"
    @update:open="value => emit('update:open', value)"
  >
    <template #body>
      <UForm
        :id="FORM_ID"
        ref="form"
        v-slot="{ errors }"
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

        <div
          v-if="group"
          class="rounded-lg bg-elevated/60 px-3 py-2"
        >
          <p class="break-words text-sm font-medium text-highlighted">
            {{ group.description }}
          </p>
          <p class="break-all text-caption text-muted">
            {{ group.code }}
          </p>
        </div>

        <template v-else>
          <UFormField
            :label="t('permissionGroups.form.source')"
            name="source"
          >
            <URadioGroup
              v-model="state.source"
              :items="sourceItems"
              :disabled="saving"
              orientation="horizontal"
              :ui="{ fieldset: 'flex-wrap gap-x-6 gap-y-2' }"
            />
          </UFormField>

          <template v-if="state.source === 'new'">
            <UFormField
              :label="t('permissions.fields.code')"
              :help="t('permissions.form.codeHelp')"
              name="code"
              required
            >
              <UInput
                v-model="state.code"
                :maxlength="PERMISSION_MAX_LENGTH.code"
                :placeholder="t('permissionGroups.form.codePlaceholder')"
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
                :placeholder="t('permissionGroups.form.descriptionPlaceholder')"
                class="w-full"
              />
            </UFormField>
          </template>

          <UFormField
            v-else
            :label="t('permissionGroups.form.existing')"
            name="existingCode"
            required
          >
            <USelect
              v-model="state.existingCode"
              :items="existingItems"
              :placeholder="t('permissionGroups.form.existingPlaceholder')"
              class="w-full"
            />
          </UFormField>
        </template>

        <PermissionItemPicker
          :permissions="itemChoices"
          :selected-codes="itemCodes"
          :blocked-codes="blockedCodes"
          :disabled="saving"
          :error="errors.find(error => error.name === 'itemCodes')?.message ?? null"
          @update:selected-codes="onItemsTicked"
        />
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
          :label="group ? t('permissions.form.save') : t('permissionGroups.actions.add')"
        />
      </div>
    </template>
  </UModal>
</template>

<script lang="ts">
import type { FormError } from '@nuxt/ui'
import PermissionItemPicker from '~/components/permission-group/PermissionItemPicker.vue'
import { PERMISSION_CODE_MIN_LENGTH, PERMISSION_MAX_LENGTH } from '~/constant/PermissionConstant'
import type { PermissionCreateRequest, PermissionItemCodes, PermissionResponse } from '~/types/permission'
import type { PermissionFormField } from '~/utils/PermissionErrorUtils'
import type { PermissionCodeProblem } from '~/utils/PermissionListUtils'

export interface PermissionGroupFieldError {
  name: PermissionFormField
  message: string
}

/** What the parent saves. */
export interface PermissionGroupFormResult {
  /** The main permission to create first; null when it already exists. */
  newPermission: PermissionCreateRequest | null
  /** The code of the main permission. */
  code: string
  /** The complete list of permissions in the group. */
  itemCodes: string[]
}

interface PermissionGroupFormValues {
  source: 'new' | 'existing'
  code: string
  description: string
  existingCode: string | undefined
  tickedCodes: string[]
}
</script>

<script setup lang="ts">
// Constants
const props = defineProps<{
  open: boolean
  /** The main permission of the group being edited; null when creating. */
  group: PermissionResponse | null
  /** Every active permission. */
  permissions: PermissionResponse[]
  itemCodesByCode: PermissionItemCodes
  saving: boolean
  serverErrors: PermissionGroupFieldError[]
  banner: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'submit': [result: PermissionGroupFormResult]
}>()

const { t } = useI18n()
const form = useTemplateRef('form')

const FORM_ID = 'permission-group-form'

/** Message key for each reason a code is refused. */
const CODE_MESSAGE_KEYS: Record<PermissionCodeProblem, string> = {
  required: 'permissions.errors.codeRequired',
  tooShort: 'permissions.errors.codeTooShort',
  badCharacters: 'permissions.errors.codeInvalid'
}

// Refs
const state = reactive<PermissionGroupFormValues>({
  source: 'new', code: '', description: '', existingCode: undefined, tickedCodes: []
})

// Computed
const sourceItems = computed(() => [
  { value: 'new', label: t('permissionGroups.form.sourceNew') },
  { value: 'existing', label: t('permissionGroups.form.sourceExisting') }
])

/** Permissions that are not a group yet; a group is changed with its own Edit button. */
const existingItems = computed(() => props.permissions
  .filter(permission => !props.itemCodesByCode[permission.code]?.length)
  .map(permission => ({ value: permission.code, label: `${permission.description} (${permission.code})` })))

/** The main permission when it already exists; null while a new one is being typed. */
const mainCode = computed(() => {
  if (props.group) return props.group.code
  return state.source === 'existing' ? state.existingCode ?? null : null
})

const itemChoices = computed(() => props.permissions.filter(permission => permission.code !== mainCode.value))

const blockedCodes = computed(() => mainCode.value ? permissionsContaining(mainCode.value, props.itemCodesByCode) : [])

/** The ticks that are allowed: choosing another main permission can make an earlier tick impossible. */
const itemCodes = computed(() => state.tickedCodes
  .filter(code => code !== mainCode.value && !blockedCodes.value.includes(code)))

// Watchers
watch(() => props.open, (isOpen) => {
  if (!isOpen) return
  state.source = 'new'
  state.code = ''
  state.description = ''
  state.existingCode = undefined
  state.tickedCodes = props.group ? [...props.itemCodesByCode[props.group.code] ?? []] : []
  form.value?.clear()
})

watch(() => props.serverErrors, (errors) => {
  form.value?.setErrors(errors.map(error => ({ name: error.name, message: error.message })))
})

// Functions
function onSubmit() {
  if (mainCode.value) {
    emit('submit', { newPermission: null, code: mainCode.value, itemCodes: itemCodes.value })
    return
  }
  const code = normalizePermissionCode(state.code)
  emit('submit', { newPermission: { code, description: state.description.trim() }, code, itemCodes: itemCodes.value })
}

function onItemsTicked(codes: string[]) {
  state.tickedCodes = codes
  form.value?.clear('itemCodes')
}

function validate(values: Partial<PermissionGroupFormValues>): FormError[] {
  const errors = props.group ? [] : validateMainPermission(values)
  if (itemCodes.value.length === 0) {
    errors.push({ name: 'itemCodes', message: t('permissionGroups.errors.itemsRequired') })
  }
  return errors
}

function validateMainPermission(values: Partial<PermissionGroupFormValues>): FormError[] {
  if (values.source === 'existing') {
    return values.existingCode
      ? []
      : [{ name: 'existingCode', message: t('permissionGroups.errors.existingRequired') }]
  }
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
