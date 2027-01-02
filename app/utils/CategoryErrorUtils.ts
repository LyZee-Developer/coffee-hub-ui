import type { Problem } from '~/types/problem'

/**
 * Turns a failed category request into what the Category page shows. Pure: returns translation KEYS
 * (i18n/locales/<code>/categories.json); the page calls t(). The server's English `message` is never shown.
 */

/** The form fields the server may mark (same names as the JSON fields). */
const CATEGORY_FORM_FIELDS = ['name', 'nameEn', 'sortOrder'] as const

export type CategoryFormField = typeof CATEGORY_FORM_FIELDS[number]

/** Where to show a save error: under fields, or in the banner above the form. */
export interface CategorySaveErrorKeys {
  fields: { name: CategoryFormField, messageKey: string }[]
  bannerKey: string | null
}

/**
 * Create / update failed. Field errors go under their fields, with a banner; anything else is only a banner.
 * @example categorySaveErrorKeys(null) // { fields: [], bannerKey: 'categories.errors.saveFailed' }
 */
export function categorySaveErrorKeys(problem: Problem | null): CategorySaveErrorKeys {
  if (problem?.code === 'VALIDATION_FAILED') {
    const fields = problem.errors
      .map(error => error.field)
      .filter(isCategoryFormField)
      .map(name => ({ name, messageKey: 'categories.errors.invalidField' }))
    return { fields, bannerKey: 'categories.errors.checkFields' }
  }
  if (problem?.code === 'NOT_FOUND') {
    return { fields: [], bannerKey: 'categories.errors.notFound' }
  }
  // Network error, 5xx or a code this page doesn't expect.
  return { fields: [], bannerKey: 'categories.errors.saveFailed' }
}

/**
 * Turning a category off or on failed.
 * @example categoryStatusErrorKey({ code: 'NOT_FOUND', ... }) // 'categories.errors.notFound'
 */
export function categoryStatusErrorKey(problem: Problem | null): string {
  // The server sends this one from Phase 2 on, when there are products (05-menu/api-contract.md, Phase 1).
  if (problem?.code === 'CATEGORY_IN_USE') return 'categories.errors.inUse'
  if (problem?.code === 'NOT_FOUND') return 'categories.errors.notFound'
  return 'categories.errors.statusFailed'
}

function isCategoryFormField(field: string): field is CategoryFormField {
  return (CATEGORY_FORM_FIELDS as readonly string[]).includes(field)
}
