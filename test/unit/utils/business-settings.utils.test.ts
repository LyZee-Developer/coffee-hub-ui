import { describe, expect, it } from 'vitest'
import type { BusinessSettingsResponse } from '~/types/businessSettings'
import type { Problem, ProblemCode } from '~/types/problem'
import { businessSettingsSaveErrorKeys } from '~/utils/BusinessSettingsErrorUtils'
import {
  businessSettingsProblems,
  emptyBusinessSettings,
  exampleReceipt,
  toBusinessSettingsForm,
  toBusinessSettingsRequest
} from '~/utils/BusinessSettingsUtils'

const SAVED: BusinessSettingsResponse = {
  name: 'ហាងសាកល្បង',
  nameEn: 'Test Cafe',
  legalName: null,
  taxNumber: null,
  phone: '012 000 000',
  address: null,
  logoUrl: null,
  baseCurrency: 'USD',
  taxMode: 'EXCLUSIVE',
  defaultTaxRate: 7.5,
  khrRounding: 100,
  defaultLanguage: 'km',
  receiptHeader: null,
  receiptFooter: null,
  createdAt: '2026-12-28T03:10:00Z',
  createdBy: null,
  updatedAt: null,
  updatedBy: null
}

/** A form without mistakes, with some fields changed. */
function form(changes: Partial<ReturnType<typeof emptyBusinessSettings>> = {}) {
  return { ...emptyBusinessSettings(), name: 'ហាងសាកល្បង', ...changes }
}

/** A fake error body as the API sends it. */
function problem(code: ProblemCode, fields: string[] = []): Problem {
  const errors = fields.map(field => ({ field, message: 'server text' }))
  return { status: 'error', message: 'Server text', timestamp: '2026-12-28T00:00:00Z', code, errors, data: null }
}

describe('toBusinessSettingsForm and toBusinessSettingsRequest', () => {
  it('sends back every saved field, without the four the server fills in', () => {
    const { createdAt, createdBy, updatedAt, updatedBy, ...fields } = SAVED
    expect([createdAt, createdBy, updatedAt, updatedBy]).toHaveLength(4)
    expect(toBusinessSettingsRequest(toBusinessSettingsForm(SAVED))).toEqual(fields)
  })

  it('trims text and turns empty optional text into null', () => {
    const body = toBusinessSettingsRequest(form({ name: ' Cafe ', phone: '  ', defaultTaxRate: ' 10 ' }))
    expect(body).toMatchObject({ name: 'Cafe', phone: null, defaultTaxRate: 10 })
  })
})

describe('businessSettingsProblems', () => {
  it('accepts a form with only the name filled in', () => {
    expect(businessSettingsProblems(form())).toEqual([])
  })

  it('marks every wrong field', () => {
    const problems = businessSettingsProblems(form({ name: ' ', phone: '012-abc', logoUrl: 'ftp://x', defaultTaxRate: '' }))
    expect(problems.map(item => item.name)).toEqual(['name', 'phone', 'logoUrl', 'defaultTaxRate'])
  })

  it('accepts tax rates from 0 to 100 with at most 2 decimals', () => {
    const keyOf = (rate: string) => businessSettingsProblems(form({ defaultTaxRate: rate }))[0]?.messageKey ?? null
    expect(['0', '7.25', '100'].map(keyOf)).toEqual([null, null, null])
    expect(keyOf('100.01')).toBe('businessSettings.errors.taxRateRange')
    expect(['10.555', '-1', 'ten'].map(keyOf)).toEqual(Array(3).fill('businessSettings.errors.taxRateInvalid'))
  })
})

describe('exampleReceipt', () => {
  it('adds the tax on top when prices are without tax', () => {
    expect(exampleReceipt(form({ defaultTaxRate: '10' }))).toEqual({ price: 10, tax: 1, total: 11 })
  })

  it('keeps the price when the tax is already in it', () => {
    expect(exampleReceipt(form({ taxMode: 'INCLUSIVE', defaultTaxRate: '10' }))).toEqual({ price: 10, tax: 0.91, total: 10 })
  })

  it('rounds a riel total to the chosen step', () => {
    const riel = form({ baseCurrency: 'KHR', defaultTaxRate: '7.25', khrRounding: 1000 })
    expect(exampleReceipt(riel)).toEqual({ price: 40000, tax: 2900, total: 43000 })
  })

  it('has no example while the tax rate is wrong', () => {
    expect(exampleReceipt(form({ defaultTaxRate: 'abc' }))).toBeNull()
  })
})

describe('businessSettingsSaveErrorKeys', () => {
  it('marks the fields the server refused and ignores unknown ones', () => {
    expect(businessSettingsSaveErrorKeys(problem('VALIDATION_FAILED', ['phone', 'other']))).toEqual({
      fields: [{ name: 'phone', messageKey: 'businessSettings.errors.invalidField' }],
      bannerKey: 'businessSettings.errors.checkFields'
    })
  })

  it('shows a general message for anything else', () => {
    expect(businessSettingsSaveErrorKeys(null)).toEqual({ fields: [], bannerKey: 'businessSettings.errors.saveFailed' })
  })
})
