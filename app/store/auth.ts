import { defineStore } from 'pinia'
import type { LoginRequest, SessionResponse } from '~/types/auth'
import { useAuthService } from '~/service/auth'

export const useAuthStore = defineStore('auth', () => {
  const state = reactive({
    session: null as SessionResponse | null,
    loaded: false,
    loadFailed: false
  })

  const isSignedIn = computed(() => state.session !== null)
  const currentBranch = computed(() => state.session?.currentBranch ?? null)

  function clear() {
    state.session = null
    state.loadFailed = false
  }

  async function fetchMe() {
    const service = useAuthService()
    try {
      state.session = await service.getSession()
      state.loadFailed = false
    } catch (error) {
      state.session = null
      state.loadFailed = errorStatus(error) !== 401
    } finally {
      state.loaded = true
    }
  }

  async function login(credentials: LoginRequest) {
    const response = await useAuthService().login(credentials)
    state.session = response
    state.loaded = true
    state.loadFailed = false
    return response
  }

  async function selectBranch(branchId: number) {
    state.session = await useAuthService().selectCurrentBranch(branchId)
  }

  async function logout() {
    const service = useAuthService()
    try {
      await service.logout()
    } catch {
    } finally {
      clear()
      state.loaded = true
    }
  }

  return { ...toRefs(state), isSignedIn, currentBranch, clear, fetchMe, login, selectBranch, logout }
})
