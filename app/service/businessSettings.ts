import type { BusinessSettingsRequest, BusinessSettingsResponse } from '~/types/businessSettings'

/**
 * HTTP calls for /business-settings (business-settings-api-requests.md).
 * Stateless: no store, no navigation. On failure each function throws the FetchError from `useApi()`.
 */
export function useBusinessSettingsService() {
  const api = useApi()

  /** The café's settings; 404 NOT_FOUND while they were never saved. GET /business-settings */
  function get() {
    return api<BusinessSettingsResponse>('/business-settings')
  }

  /** Saves the settings, the first time (201) and every time after (200). PUT /business-settings */
  function save(body: BusinessSettingsRequest) {
    return api<BusinessSettingsResponse>('/business-settings', { method: 'PUT', body })
  }

  return { get, save }
}
