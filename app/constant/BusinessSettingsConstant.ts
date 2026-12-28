import type { BaseCurrency, KhrRounding, TaxMode } from '~/types/businessSettings'

/**
 * Fixed data for Settings > Business Config: the rules of business-settings-api-requests.md, section 3.
 * The server checks the same rules; the form checks them first so people see mistakes before saving.
 */

export const BASE_CURRENCIES: readonly BaseCurrency[] = ['USD', 'KHR']
export const TAX_MODES: readonly TaxMode[] = ['EXCLUSIVE', 'INCLUSIVE']
export const KHR_ROUNDINGS: readonly KhrRounding[] = [1, 100, 500, 1000]

/** Digits, spaces, '+' and '-'. */
export const BUSINESS_PHONE_PATTERN = /^[0-9 +-]+$/
/** A web address without spaces. */
export const LOGO_URL_PATTERN = /^https?:\/\/\S+$/

export const MAX_TAX_RATE = 100
/** Digits with at most 2 decimals, like 10 or 7.25. */
export const TAX_RATE_PATTERN = /^\d+(\.\d{1,2})?$/

/** Longest text the server accepts for each field. */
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

/** Price of the one item on the example receipt, in each currency. */
export const EXAMPLE_ITEM_PRICE: Record<BaseCurrency, number> = { USD: 10, KHR: 40000 }
