<!--
  The business settings form (business-settings-api-requests.md, section 3) with an example receipt beside it.
  Presentational: it checks the rules and emits; the parent component saves and passes errors back.
-->
<template>
  <UForm
    ref="form"
    :state="state"
    :validate="validate"
    :validate-on="['blur']"
    :loading-auto="false"
    :disabled="saving"
    class="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]"
    @submit="emit('submit', toBusinessSettingsRequest(state))"
    @error="focusFirstError"
  >
    <div class="flex min-w-0 flex-col gap-4">
      <UAlert
        v-if="settings === null"
        color="info"
        variant="subtle"
        icon="i-lucide-info"
        :title="t('businessSettings.page.firstTimeTitle')"
        :description="t('businessSettings.page.firstTimeText')"
      />

      <BusinessSettingsSection
        icon="i-lucide-coffee"
        :title="t('businessSettings.sections.cafe.title')"
        :text="t('businessSettings.sections.cafe.text')"
      >
        <UFormField
          :label="t('businessSettings.fields.name')"
          name="name"
          required
        >
          <UInput
            v-model="state.name"
            :maxlength="BUSINESS_SETTINGS_MAX_LENGTH.name"
            :placeholder="t('businessSettings.form.namePlaceholder')"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="t('businessSettings.fields.nameEn')"
          name="nameEn"
        >
          <UInput
            v-model="state.nameEn"
            :maxlength="BUSINESS_SETTINGS_MAX_LENGTH.nameEn"
            :placeholder="t('businessSettings.form.nameEnPlaceholder')"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="t('businessSettings.fields.phone')"
          name="phone"
        >
          <DigitInput
            v-model="state.phone"
            :format="formatPhone"
            :placeholder="t('businessSettings.form.phonePlaceholder')"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="t('businessSettings.fields.logoUrl')"
          :help="t('businessSettings.form.logoUrlHelp')"
          name="logoUrl"
        >
          <UInput
            v-model="state.logoUrl"
            inputmode="url"
            spellcheck="false"
            :maxlength="BUSINESS_SETTINGS_MAX_LENGTH.logoUrl"
            :placeholder="t('businessSettings.form.logoUrlPlaceholder')"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="t('businessSettings.fields.address')"
          name="address"
          class="sm:col-span-2"
        >
          <UTextarea
            v-model="state.address"
            :maxlength="BUSINESS_SETTINGS_MAX_LENGTH.address"
            :rows="2"
            autoresize
            :placeholder="t('businessSettings.form.addressPlaceholder')"
            class="w-full"
          />
        </UFormField>
      </BusinessSettingsSection>

      <BusinessSettingsSection
        icon="i-lucide-file-badge"
        :title="t('businessSettings.sections.company.title')"
        :text="t('businessSettings.sections.company.text')"
      >
        <UFormField
          :label="t('businessSettings.fields.legalName')"
          name="legalName"
        >
          <UInput
            v-model="state.legalName"
            :maxlength="BUSINESS_SETTINGS_MAX_LENGTH.legalName"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="t('businessSettings.fields.taxNumber')"
          name="taxNumber"
        >
          <UInput
            v-model="state.taxNumber"
            :maxlength="BUSINESS_SETTINGS_MAX_LENGTH.taxNumber"
            class="w-full"
          />
        </UFormField>
      </BusinessSettingsSection>

      <BusinessSettingsSection
        icon="i-lucide-banknote"
        :title="t('businessSettings.sections.money.title')"
        :text="t('businessSettings.sections.money.text')"
      >
        <UFormField
          :label="t('businessSettings.fields.baseCurrency')"
          name="baseCurrency"
          required
        >
          <USelect
            v-model="state.baseCurrency"
            :items="currencyItems"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="t('businessSettings.fields.khrRounding')"
          name="khrRounding"
          required
        >
          <USelect
            v-model="state.khrRounding"
            :items="roundingItems"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="t('businessSettings.fields.taxMode')"
          name="taxMode"
          required
          class="sm:col-span-2"
        >
          <URadioGroup
            v-model="state.taxMode"
            :items="taxModeItems"
            variant="card"
            :ui="{ fieldset: 'grid grid-cols-1 gap-3 sm:grid-cols-2' }"
          />
        </UFormField>

        <UFormField
          :label="t('businessSettings.fields.defaultTaxRate')"
          name="defaultTaxRate"
          required
        >
          <UInput
            v-model="state.defaultTaxRate"
            inputmode="decimal"
            class="w-full"
          >
            <template #trailing>
              <span class="text-muted">%</span>
            </template>
          </UInput>
        </UFormField>
      </BusinessSettingsSection>

      <BusinessSettingsSection
        icon="i-lucide-receipt-text"
        :title="t('businessSettings.sections.receipt.title')"
        :text="t('businessSettings.sections.receipt.text')"
      >
        <UFormField
          :label="t('businessSettings.fields.defaultLanguage')"
          name="defaultLanguage"
          required
          class="sm:col-span-2"
        >
          <USelect
            v-model="state.defaultLanguage"
            :items="languageItems"
            class="w-full sm:w-1/2"
          />
        </UFormField>

        <UFormField
          :label="t('businessSettings.fields.receiptHeader')"
          name="receiptHeader"
        >
          <UTextarea
            v-model="state.receiptHeader"
            :maxlength="BUSINESS_SETTINGS_MAX_LENGTH.receiptHeader"
            :rows="3"
            autoresize
            :placeholder="t('businessSettings.form.receiptHeaderPlaceholder')"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="t('businessSettings.fields.receiptFooter')"
          name="receiptFooter"
        >
          <UTextarea
            v-model="state.receiptFooter"
            :maxlength="BUSINESS_SETTINGS_MAX_LENGTH.receiptFooter"
            :rows="3"
            autoresize
            :placeholder="t('businessSettings.form.receiptFooterPlaceholder')"
            class="w-full"
          />
        </UFormField>
      </BusinessSettingsSection>
    </div>

    <BusinessReceiptPreview
      :values="state"
      class="lg:sticky lg:top-4"
    />

    <!-- Stays at the bottom of the screen, so saving never needs a scroll. -->
    <div class="sticky -bottom-2 z-10 flex flex-col gap-3 rounded-xl bg-default p-4 shadow-lg ring ring-default sm:-bottom-4 lg:col-span-2">
      <UAlert
        v-if="banner"
        role="alert"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="banner"
      />
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p
          class="text-sm text-muted"
          role="status"
        >
          {{ statusText }}
        </p>
        <div class="flex gap-2">
          <UButton
            v-if="hasChanges"
            type="button"
            color="neutral"
            variant="ghost"
            :label="t('businessSettings.form.discard')"
            :disabled="saving"
            @click="resetForm"
          />
          <UButton
            type="submit"
            color="primary"
            :loading="saving"
            :disabled="!canSave"
            :label="settings === null ? t('businessSettings.form.save') : t('businessSettings.form.saveChanges')"
          />
        </div>
      </div>
    </div>
  </UForm>
</template>

<script lang="ts">
import type { FormError, FormErrorEvent } from '@nuxt/ui'
import DigitInput from '~/components/common/DigitInput.vue'
import BusinessReceiptPreview from '~/components/business/BusinessReceiptPreview.vue'
import BusinessSettingsSection from '~/components/business/BusinessSettingsSection.vue'
import {
  BASE_CURRENCIES,
  BUSINESS_SETTINGS_MAX_LENGTH,
  KHR_ROUNDINGS,
  TAX_MODES
} from '~/constant/BusinessSettingsConstant'
import type { BusinessSettingsRequest, BusinessSettingsResponse } from '~/types/businessSettings'
import type { BusinessSettingsFormValues } from '~/utils/BusinessSettingsUtils'

export interface BusinessSettingsFieldError {
  name: keyof BusinessSettingsFormValues
  message: string
}
</script>

<script setup lang="ts">
// Constants
const props = defineProps<{
  /** What is saved now; null before the first save. */
  settings: BusinessSettingsResponse | null
  saving: boolean
  serverErrors: BusinessSettingsFieldError[]
  /** Already translated; null when there is no problem. */
  banner: string | null
}>()

const emit = defineEmits<{
  submit: [values: BusinessSettingsRequest]
}>()

const { t, locale } = useI18n()
const { locales } = useAppLocale()
const form = useTemplateRef('form')

// Refs
const state = reactive<BusinessSettingsFormValues>(savedValues())

// Computed
const hasChanges = computed(() => !isDeepEqual({ ...state }, savedValues()))

/** The first save may use only the defaults, so it doesn't need a change. */
const canSave = computed(() => props.settings === null || hasChanges.value)

const statusText = computed(() => {
  if (hasChanges.value) return t('businessSettings.form.unsaved')
  return props.settings === null ? t('businessSettings.form.notSaved') : t('businessSettings.form.saved')
})

const currencyItems = computed(() => BASE_CURRENCIES.map(currency => ({
  label: t(`businessSettings.currency.${currency}`),
  value: currency
})))

const roundingItems = computed(() => KHR_ROUNDINGS.map(step => ({
  label: step === 1
    ? t('businessSettings.rounding.exact')
    : t('businessSettings.rounding.step', { amount: formatNumber(step, {}, locale.value) }),
  value: step
})))

const taxModeItems = computed(() => TAX_MODES.map(taxMode => ({
  label: t(`businessSettings.taxMode.${taxMode}.label`),
  description: t(`businessSettings.taxMode.${taxMode}.text`),
  value: taxMode
})))

/** Each language in its own script, like the header picker. */
const languageItems = computed(() => locales.value.map(item => ({ label: item.name ?? item.code, value: item.code })))

// Watchers
// After a save the server's answer (trimmed text) becomes the new starting point.
watch(() => props.settings, resetForm)

watch(() => props.serverErrors, (errors) => {
  form.value?.setErrors(errors.map(error => ({ name: error.name, message: error.message })))
})

// Functions
/**
 * The form is long, so go to the first mistake instead of leaving it out of sight.
 * Needs `loading-auto` off: it disables the inputs during the check, and a disabled input can't take focus.
 */
function focusFirstError(event: FormErrorEvent) {
  const firstId = event.errors[0]?.id
  if (firstId) document.getElementById(firstId)?.focus()
}

function resetForm() {
  Object.assign(state, savedValues())
  form.value?.clear()
}

function validate(): FormError[] {
  return businessSettingsProblems(state).map(problem => ({ name: problem.name, message: t(problem.messageKey) }))
}

function savedValues(): BusinessSettingsFormValues {
  return props.settings ? toBusinessSettingsForm(props.settings) : emptyBusinessSettings()
}
</script>
