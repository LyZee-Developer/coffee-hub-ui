import { formatSavedPhone } from './NumberFormatUtils'
import {
  BUSINESS_PHONE_PATTERN,
  EXAMPLE_ITEM_PRICE,
  LOGO_URL_PATTERN,
  MAX_TAX_RATE,
  TAX_RATE_PATTERN
} from '~/constant/BusinessSettingsConstant'
import type { BaseCurrency, BusinessSettingsRequest, KhrRounding } from '~/types/businessSettings'
import { fromMinorUnits, percentOfMoney, subtractMoney, sumMoney, toMinorUnits } from './CurrencyUtils'

/** What the form holds: optional text is '' when empty, and the tax rate is text while someone types it. */
export type BusinessSettingsFormValues
  = Omit<{ [Field in keyof BusinessSettingsRequest]: NonNullable<BusinessSettingsRequest[Field]> }, 'defaultTaxRate'>
    & { defaultTaxRate: string }

export interface BusinessSettingsProblem {
  name: keyof BusinessSettingsFormValues
  messageKey: string
}

/** The form before the first save; the choices are the server's own defaults. */
export function emptyBusinessSettings(): BusinessSettingsFormValues {
  return {
    name: '',
    nameEn: '',
    legalName: '',
    taxNumber: '',
    phone: '',
    address: '',
    logoUrl: '',
    baseCurrency: 'USD',
    taxMode: 'EXCLUSIVE',
    defaultTaxRate: '0',
    khrRounding: 100,
    defaultLanguage: 'km',
    receiptHeader: '',
    receiptFooter: ''
  }
}

/** Saved settings as form values. Only the form's own fields: the answer also has createdAt and so on. */
export function toBusinessSettingsForm(settings: BusinessSettingsRequest): BusinessSettingsFormValues {
  return {
    name: settings.name,
    nameEn: settings.nameEn ?? '',
    legalName: settings.legalName ?? '',
    taxNumber: settings.taxNumber ?? '',
    phone: formatSavedPhone(settings.phone) ?? '',
    address: settings.address ?? '',
    logoUrl: settings.logoUrl ?? '',
    baseCurrency: settings.baseCurrency,
    taxMode: settings.taxMode,
    defaultTaxRate: String(settings.defaultTaxRate),
    khrRounding: settings.khrRounding,
    defaultLanguage: settings.defaultLanguage,
    receiptHeader: settings.receiptHeader ?? '',
    receiptFooter: settings.receiptFooter ?? ''
  }
}

/** Form values as the PUT body: trimmed, and empty optional text becomes null. Check the form first. */
export function toBusinessSettingsRequest(values: BusinessSettingsFormValues): BusinessSettingsRequest {
  return {
    name: values.name.trim(),
    nameEn: values.nameEn.trim() || null,
    legalName: values.legalName.trim() || null,
    taxNumber: values.taxNumber.trim() || null,
    phone: values.phone.trim() || null,
    address: values.address.trim() || null,
    logoUrl: values.logoUrl.trim() || null,
    baseCurrency: values.baseCurrency,
    taxMode: values.taxMode,
    defaultTaxRate: Number(values.defaultTaxRate.trim()),
    khrRounding: values.khrRounding,
    defaultLanguage: values.defaultLanguage,
    receiptHeader: values.receiptHeader.trim() || null,
    receiptFooter: values.receiptFooter.trim() || null
  }
}

/** Every mistake in the form, with the translation key of its message. Too long text can't be typed. */
export function businessSettingsProblems(values: BusinessSettingsFormValues): BusinessSettingsProblem[] {
  const problems: BusinessSettingsProblem[] = []
  if (!values.name.trim()) {
    problems.push({ name: 'name', messageKey: 'businessSettings.errors.nameRequired' })
  }
  const phone = values.phone.trim()
  if (phone && !BUSINESS_PHONE_PATTERN.test(phone)) {
    problems.push({ name: 'phone', messageKey: 'businessSettings.errors.phoneInvalid' })
  }
  const logoUrl = values.logoUrl.trim()
  if (logoUrl && !LOGO_URL_PATTERN.test(logoUrl)) {
    problems.push({ name: 'logoUrl', messageKey: 'businessSettings.errors.logoUrlInvalid' })
  }
  const taxRateKey = taxRateProblemKey(values.defaultTaxRate)
  if (taxRateKey) {
    problems.push({ name: 'defaultTaxRate', messageKey: taxRateKey })
  }
  return problems
}

/** What one item costs the customer with these settings; null while the tax rate is not valid. */
export function exampleReceipt(values: BusinessSettingsFormValues): { price: number, tax: number, total: number } | null {
  if (taxRateProblemKey(values.defaultTaxRate)) return null
  const rate = Number(values.defaultTaxRate.trim())
  const currency = values.baseCurrency
  const price = EXAMPLE_ITEM_PRICE[currency]

  if (values.taxMode === 'INCLUSIVE') {
    // The price is 100% + the tax, so the part before tax is price / (100 + rate) * 100.
    const beforeTax = fromMinorUnits(toMinorUnits((price * 100) / (100 + rate), currency) ?? 0, currency)
    return { price, tax: subtractMoney(price, beforeTax, currency) ?? 0, total: price }
  }
  const tax = percentOfMoney(price, rate, currency) ?? 0
  return { price, tax, total: roundRiel(sumMoney([price, tax], currency), currency, values.khrRounding) }
}

/** Riel totals go to the nearest step (e.g. 100); dollars stay as they are. */
function roundRiel(amount: number, currency: BaseCurrency, step: KhrRounding): number {
  return currency === 'KHR' ? Math.round(amount / step) * step : amount
}

function taxRateProblemKey(text: string): string | null {
  const rate = text.trim()
  if (!rate) return 'businessSettings.errors.taxRateRequired'
  if (!TAX_RATE_PATTERN.test(rate)) return 'businessSettings.errors.taxRateInvalid'
  if (Number(rate) > MAX_TAX_RATE) return 'businessSettings.errors.taxRateRange'
  return null
}
