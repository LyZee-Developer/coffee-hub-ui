/** The café's settings (business-settings-api-requests.md). There is one record for the whole café, so no id. */

export type BaseCurrency = 'USD' | 'KHR'

/** INCLUSIVE: prices already have the tax in them. EXCLUSIVE: the tax is added on top. */
export type TaxMode = 'INCLUSIVE' | 'EXCLUSIVE'

/** Riel amounts are rounded to this. */
export type KhrRounding = 1 | 100 | 500 | 1000

export type BusinessLanguage = 'km' | 'en'

/** Body of PUT /business-settings. It replaces every field, so always send all of them. */
export interface BusinessSettingsRequest {
  name: string
  nameEn: string | null
  legalName: string | null
  taxNumber: string | null
  phone: string | null
  address: string | null
  logoUrl: string | null
  baseCurrency: BaseCurrency
  taxMode: TaxMode
  /** Percent, 0 to 100: 10 means 10%. */
  defaultTaxRate: number
  khrRounding: KhrRounding
  defaultLanguage: BusinessLanguage
  receiptHeader: string | null
  receiptFooter: string | null
}

export interface BusinessSettingsResponse extends BusinessSettingsRequest {
  createdAt: string
  createdBy: string | null
  updatedAt: string | null
  updatedBy: string | null
}
