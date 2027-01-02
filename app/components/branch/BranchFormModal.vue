<template>
  <UModal :open="open" :title="mode === 'create' ? t('branches.form.createTitle') : t('branches.form.editTitle')"
    :description="t('branches.form.description')" :dismissible="!saving" :ui="{ content: 'sm:max-w-xl' }"
    @update:open="value => emit('update:open', value)">
    <template #body>
      <UForm :id="FORM_ID" ref="form" :state="state" :validate="validate" :validate-on="['blur']"
        class="flex flex-col gap-4" @submit="onSubmit">
        <UAlert v-if="banner" role="alert" color="error" variant="subtle" icon="i-lucide-circle-alert"
          :title="banner" />

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <UFormField :label="t('branches.fields.code')" :hint="t('branches.form.required')" name="code"
            class="sm:col-span-1">
            <UInput v-model="state.code" :maxlength="BRANCH_MAX_LENGTH.code"
              :placeholder="t('branches.form.codePlaceholder')" autocapitalize="characters" spellcheck="false"
              class="w-full" />
          </UFormField>

          <UFormField :label="t('branches.fields.name')" :hint="t('branches.form.required')" name="name"
            class="sm:col-span-2">
            <UInput v-model="state.name" :maxlength="BRANCH_MAX_LENGTH.name"
              :placeholder="t('branches.form.namePlaceholder')" class="w-full" />
          </UFormField>
        </div>

        <UFormField :label="t('branches.fields.nameEn')" name="nameEn">
          <UInput v-model="state.nameEn" :maxlength="BRANCH_MAX_LENGTH.nameEn"
            :placeholder="t('branches.form.nameEnPlaceholder')" class="w-full" />
        </UFormField>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <UFormField :label="t('branches.fields.phone')" name="phone">
            <DigitInput v-model="state.phone" :format="formatPhone" :placeholder="t('branches.form.phonePlaceholder')" class="w-full" />
          </UFormField>

          <UFormField :label="t('branches.fields.city')" name="city">
            <UInput v-model="state.city" :maxlength="BRANCH_MAX_LENGTH.city"
              :placeholder="t('branches.form.cityPlaceholder')" class="w-full" />
          </UFormField>
        </div>

        <UFormField :label="t('branches.fields.address')" name="address">
          <UTextarea v-model="state.address" :maxlength="BRANCH_MAX_LENGTH.address" :rows="2" autoresize
            :placeholder="t('branches.form.addressPlaceholder')" class="w-full" />
        </UFormField>
      </UForm>
    </template>

    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton type="button" color="neutral" variant="ghost" :label="t('branches.form.cancel')" :disabled="saving"
          @click="emit('update:open', false)" />
        <UButton type="submit" :form="FORM_ID" color="primary" :loading="saving"
          :label="mode === 'create' ? t('branches.form.create') : t('branches.form.save')" />
      </div>
    </template>
  </UModal>
</template>

<script lang="ts">
import type { FormError } from '@nuxt/ui'
import DigitInput from '~/components/common/DigitInput.vue'
import { BRANCH_CODE_PATTERN, BRANCH_MAX_LENGTH } from '~/constant/BranchConstant'
import type { BranchRequest, BranchResponse } from '~/types/branch'

export type BranchFormMode = 'create' | 'edit'

export interface BranchFieldError {
  name: keyof BranchFormValues
  message: string
}

interface BranchFormValues {
  code: string
  name: string
  nameEn: string
  phone: string
  address: string
  city: string
}
</script>

<script setup lang="ts">
// Constants
const props = defineProps<{
  open: boolean
  mode: BranchFormMode
  branch: BranchResponse | null
  saving: boolean
  serverErrors: BranchFieldError[]
  banner: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'submit': [values: BranchRequest]
}>()

const { t } = useI18n()
const form = useTemplateRef('form')

const FORM_ID = 'branch-form'

// Refs
const state = reactive<BranchFormValues>(emptyValues())

// Watchers
watch(() => props.open, (isOpen) => {
  if (!isOpen) return
  Object.assign(state, props.branch ? toFormValues(props.branch) : emptyValues())
  form.value?.clear()
})

watch(() => props.serverErrors, (errors) => {
  form.value?.setErrors(errors.map(error => ({ name: error.name, message: error.message })))
})

// Functions
function onSubmit() {
  emit('submit', toRequest(state))
}

function validate(values: Partial<BranchFormValues>): FormError[] {
  const errors: FormError[] = []
  const code = values.code?.trim() ?? ''
  const name = values.name?.trim() ?? ''

  if (!code) {
    errors.push({ name: 'code', message: t('branches.form.errors.codeRequired') })
  } else if (!BRANCH_CODE_PATTERN.test(code)) {
    errors.push({ name: 'code', message: t('branches.form.errors.codeInvalid') })
  }

  if (!name) {
    errors.push({ name: 'name', message: t('branches.form.errors.nameRequired') })
  }

  return errors
}

function emptyValues(): BranchFormValues {
  return { code: '', name: '', nameEn: '', phone: '', address: '', city: '' }
}

function toFormValues(branch: BranchResponse): BranchFormValues {
  return {
    code: branch.code,
    name: branch.name,
    nameEn: branch.nameEn ?? '',
    phone: formatSavedPhone(branch.phone) ?? '',
    address: branch.address ?? '',
    city: branch.city ?? ''
  }
}

function toRequest(values: BranchFormValues): BranchRequest {
  return {
    code: values.code.trim(),
    name: values.name.trim(),
    nameEn: values.nameEn.trim() || null,
    phone: values.phone.trim() || null,
    address: values.address.trim() || null,
    city: values.city.trim() || null
  }
}
</script>
