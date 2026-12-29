import type { BaseCurrency, KhrRounding, TaxMode } from '~/types/businessSettings'

export const BASE_CURRENCIES: readonly BaseCurrency[] = ['USD', 'KHR']
export const TAX_MODES: readonly TaxMode[] = ['EXCLUSIVE', 'INCLUSIVE']
export const KHR_ROUNDINGS: readonly KhrRounding[] = [1, 100, 500, 1000]

export const BUSINESS_PHONE_PATTERN = /^[0-9 +-]+$/
export const LOGO_URL_PATTERN = /^https?:\/\/\S+$/

export const MAX_TAX_RATE = 100
export const TAX_RATE_PATTERN = /^\d+(\.\d{1,2})?$/

export const BUSINESS_SETTINGS_MAX_LENGTH = {
  name: 150,
  nameEn: 150,
  legalName: 200,
  taxNumber: 50,
  phone: 32,
  address: 255,
  logoUrl: 500,
  receiptHeader: 255,
  receiptFooter: 255
} as const

export const EXAMPLE_ITEM_PRICE: Record<BaseCurrency, number> = { USD: 10, KHR: 40000 }
