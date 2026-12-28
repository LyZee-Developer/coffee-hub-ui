<!--
  An example receipt that follows the form while someone types, so they see what each setting does.
  It is only an example: the real receipt belongs to the Sale module.
-->
<template>
  <section
    class="rounded-xl bg-default p-5 ring ring-default"
    :aria-label="t('businessSettings.preview.title')"
  >
    <h2 class="font-medium text-highlighted">
      {{ t('businessSettings.preview.title') }}
    </h2>

    <div class="mt-4 rounded-lg bg-elevated/50 p-4 text-sm text-default">
      <div class="flex flex-col items-center gap-1 text-center">
        <img
          v-if="logoSource && !logoFailed"
          :src="logoSource"
          :alt="t('businessSettings.preview.logoAlt')"
          referrerpolicy="no-referrer"
          class="mb-1 size-14 rounded-lg object-contain"
          @error="logoFailed = true"
        >
        <p class="w-full font-medium break-words text-highlighted">
          {{ values.name.trim() || t('businessSettings.preview.nameMissing') }}
        </p>
        <p
          v-for="line in detailLines"
          :key="line"
          class="w-full text-xs break-words text-muted"
        >
          {{ line }}
        </p>
        <p
          v-if="values.receiptHeader.trim()"
          class="mt-2 w-full break-words whitespace-pre-line"
        >
          {{ values.receiptHeader.trim() }}
        </p>
      </div>

      <dl
        v-if="amounts"
        class="my-4 flex flex-col gap-1.5 border-y border-dashed border-accented py-3 tabular-nums"
      >
        <div class="flex justify-between gap-3">
          <dt>{{ t('businessSettings.preview.item') }}</dt>
          <dd>{{ money(amounts.price) }}</dd>
        </div>
        <div class="flex justify-between gap-3 text-muted">
          <dt>{{ taxLabel }}</dt>
          <dd>{{ money(amounts.tax) }}</dd>
        </div>
        <div class="flex justify-between gap-3 font-medium text-highlighted">
          <dt>{{ t('businessSettings.preview.total') }}</dt>
          <dd>{{ money(amounts.total) }}</dd>
        </div>
      </dl>
      <p
        v-else
        class="my-4 border-y border-dashed border-accented py-3 text-center text-muted"
      >
        {{ t('businessSettings.preview.taxInvalid') }}
      </p>

      <p
        v-if="values.receiptFooter.trim()"
        class="text-center break-words whitespace-pre-line"
      >
        {{ values.receiptFooter.trim() }}
      </p>
    </div>

    <p
      v-if="logoFailed"
      role="status"
      class="mt-3 text-xs text-warning"
    >
      {{ t('businessSettings.preview.logoFailed') }}
    </p>
    <p class="mt-3 text-xs text-muted">
      {{ t('businessSettings.preview.note') }}
    </p>
  </section>
</template>

<script setup lang="ts">
// Imports
import { LOGO_URL_PATTERN } from '~/constant/BusinessSettingsConstant'
import type { BusinessSettingsFormValues } from '~/utils/BusinessSettingsUtils'

// Constants
const props = defineProps<{
  values: BusinessSettingsFormValues
}>()

const { t, locale } = useI18n()

/** Wait until typing stops, so a half-typed web address isn't requested on every key. */
const LOGO_DELAY_MS = 600

// Refs
/** The picture on the receipt; '' shows none. */
const logoSource = ref('')
const logoFailed = ref(false)

// Computed
const detailLines = computed(() => {
  const { nameEn, legalName, address, phone, taxNumber } = props.values
  const taxNumberLine = taxNumber.trim() && t('businessSettings.preview.taxNumber', { number: taxNumber.trim() })
  return [nameEn.trim(), legalName.trim(), address.trim(), phone.trim(), taxNumberLine].filter(line => line !== '')
})

const amounts = computed(() => exampleReceipt(props.values))

const taxLabel = computed(() => {
  const key = props.values.taxMode === 'INCLUSIVE' ? 'taxIncluded' : 'tax'
  return t(`businessSettings.preview.${key}`, { rate: Number(props.values.defaultTaxRate) })
})

// Watchers
watch(() => props.values.logoUrl.trim(), (logoUrl, _previous, onCleanup) => {
  const timer = setTimeout(() => {
    logoFailed.value = false
    logoSource.value = LOGO_URL_PATTERN.test(logoUrl) ? logoUrl : ''
  }, LOGO_DELAY_MS)
  onCleanup(() => clearTimeout(timer))
}, { immediate: true })

// Functions
function money(amount: number): string | null {
  // Riel has no cents, but the browser's currency format shows ".00".
  if (props.values.baseCurrency === 'KHR') {
    return `${formatNumber(amount, { maximumFractionDigits: 0 }, locale.value)} ៛`
  }
  return formatCurrency(amount, props.values.baseCurrency, locale.value)
}
</script>
