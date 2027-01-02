<!--
  Create or edit a category: Khmer name, English name and its place on the menu.
  Presentational: it checks the fields and emits `submit`; the page saves and passes problems back.
-->
<template>
  <UModal
    :open="open"
    :title="mode === 'create' ? t('categories.form.createTitle') : t('categories.form.editTitle')"
    :description="t('categories.form.description')"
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
          :label="t('categories.fields.name')"
          :hint="t('categories.form.required')"
          name="name"
        >
          <UInput
            v-model="state.name"
            :maxlength="CATEGORY_MAX_LENGTH.name"
            :placeholder="t('categories.form.namePlaceholder')"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="t('categories.fields.nameEn')"
          name="nameEn"
        >
          <UInput
            v-model="state.nameEn"
            :maxlength="CATEGORY_MAX_LENGTH.nameEn"
            :placeholder="t('categories.form.nameEnPlaceholder')"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="t('categories.fields.sortOrder')"
          :help="t('categories.form.sortOrderHelp')"
          name="sortOrder"
        >
          <UInputNumber
            v-model="state.sortOrder"
            :min="0"
            :max="CATEGORY_MAX_SORT_ORDER"
            :format-options="{ maximumFractionDigits: 0, useGrouping: false }"
            class="w-40"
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
          :label="t('categories.form.cancel')"
          :disabled="saving"
          @click="emit('update:open', false)"
        />
        <UButton
          type="submit"
          :form="FORM_ID"
          color="primary"
          :loading="saving"
          :label="mode === 'create' ? t('categories.form.create') : t('categories.form.save')"
        />
      </div>
    </template>
  </UModal>
</template>

<script lang="ts">
import type { FormError } from '@nuxt/ui'
import { CATEGORY_MAX_LENGTH, CATEGORY_MAX_SORT_ORDER } from '~/constant/CategoryConstant'
import type { CategoryRequest, CategoryResponse } from '~/types/category'
import type { CategoryFormField } from '~/utils/CategoryErrorUtils'

export type CategoryFormMode = 'create' | 'edit'

export interface CategoryFieldError {
  name: CategoryFormField
  message: string
}
</script>

<script setup lang="ts">
// Constants
interface CategoryFormValues {
  name: string
  nameEn: string
  /** Empty while the person clears the box. */
  sortOrder: number | null
}

const props = defineProps<{
  open: boolean
  mode: CategoryFormMode
  /** The category to edit; null for a new one. */
  category: CategoryResponse | null
  saving: boolean
  serverErrors: CategoryFieldError[]
  banner: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'submit': [values: CategoryRequest]
}>()

const { t } = useI18n()
const form = useTemplateRef('form')

const FORM_ID = 'category-form'

// Refs
const state = reactive<CategoryFormValues>(toFormValues(null))

// Watchers
watch(() => props.open, (isOpen) => {
  if (!isOpen) return
  Object.assign(state, toFormValues(props.category))
  form.value?.clear()
})

watch(() => props.serverErrors, (errors) => {
  form.value?.setErrors(errors)
})

// Functions
function onSubmit() {
  emit('submit', {
    name: state.name.trim(),
    nameEn: state.nameEn.trim() || null,
    sortOrder: state.sortOrder ?? 0
  })
}

function validate(values: Partial<CategoryFormValues>): FormError[] {
  if (values.name?.trim()) return []
  return [{ name: 'name', message: t('categories.form.errors.nameRequired') }]
}

/** The category's values as the inputs need them; empty ones for a new category. */
function toFormValues(category: CategoryResponse | null): CategoryFormValues {
  return {
    name: category?.name ?? '',
    nameEn: category?.nameEn ?? '',
    sortOrder: category?.sortOrder ?? 0
  }
}
</script>
