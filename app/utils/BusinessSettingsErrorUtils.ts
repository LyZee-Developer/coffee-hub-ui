import type { Problem } from '~/types/problem'
import { emptyBusinessSettings } from './BusinessSettingsUtils'
import type { BusinessSettingsFormValues, BusinessSettingsProblem } from './BusinessSettingsUtils'

/** Where to show a save error: under fields, and in the banner above the form. */
export interface BusinessSettingsSaveErrorKeys {
  fields: BusinessSettingsProblem[]
  bannerKey: string
}

/**
 * Turns a failed save into what Settings > Business Config shows. Pure: returns translation KEYS
 * (i18n/locales/<code>/businessSettings.json); the component calls t(). The server's English `message` is never shown.
 * Codes: business-settings-api-requests.md, section 3.
 */
export function businessSettingsSaveErrorKeys(problem: Problem | null): BusinessSettingsSaveErrorKeys {
  if (problem?.code === 'VALIDATION_FAILED') {
    const fields = problem.errors
      .map(error => error.field)
      .filter(isFormField)
      .map(name => ({ name, messageKey: 'businessSettings.errors.invalidField' }))
    return { fields, bannerKey: 'businessSettings.errors.checkFields' }
  }
  // Network error, 5xx or a code this page doesn't expect.
  return { fields: [], bannerKey: 'businessSettings.errors.saveFailed' }
}

function isFormField(field: string): field is keyof BusinessSettingsFormValues {
  return field in emptyBusinessSettings()
}
