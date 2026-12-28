import { defineStore } from 'pinia'
import { useBusinessSettingsService } from '~/service/businessSettings'
import type { BusinessSettingsRequest, BusinessSettingsResponse } from '~/types/businessSettings'

export type BusinessSettingsLoadStatus = 'idle' | 'loading' | 'ready' | 'error'

/**
 * Settings > Business Config: the café's one settings record (business-settings-api-requests.md).
 * Errors from save are thrown on to the component, which shows them.
 */
export const useBusinessSettingsStore = defineStore('businessSettings', () => {
  const state = reactive({
    /** null when nothing was saved yet (once loadStatus is 'ready'). */
    settings: null as BusinessSettingsResponse | null,
    loadStatus: 'idle' as BusinessSettingsLoadStatus
  })

  async function load() {
    state.loadStatus = 'loading'
    try {
      state.settings = await useBusinessSettingsService().get()
      state.loadStatus = 'ready'
    } catch (error) {
      // "Not found" is normal on a new system: the page then shows an empty form.
      const isNeverSaved = toProblem(error)?.code === 'NOT_FOUND'
      state.settings = null
      state.loadStatus = isNeverSaved ? 'ready' : 'error'
    }
  }

  async function save(body: BusinessSettingsRequest) {
    state.settings = await useBusinessSettingsService().save(body)
  }

  return { ...toRefs(state), load, save }
})
