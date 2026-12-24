import { defineStore } from 'pinia'
import { usePermissionService } from '~/service/permission'
import type { PermissionLoadStatus } from '~/store/permission'
import type { PermissionCreateRequest, PermissionItemCodes, PermissionResponse } from '~/types/permission'

/**
 * Settings > Permission groups: which permissions are in which permission (permission-item-api-design.md).
 * Errors from createPermission / saveItems are thrown on to the component, which shows them.
 */
export const usePermissionGroupStore = defineStore('permissionGroup', () => {
  const state = reactive({
    /** The active permissions, sorted by code; null until the first load. */
    permissions: null as PermissionResponse[] | null,
    itemCodesByCode: {} as PermissionItemCodes,
    loadStatus: 'idle' as PermissionLoadStatus
  })

  // Computed
  const groups = computed(() => buildPermissionGroups(state.permissions ?? [], state.itemCodesByCode))

  /**
   * Loads the active permissions and what is in each one. The API has no list of groups,
   * so this sends one small request per permission. Keeps the old list on screen while loading.
   */
  async function loadGroups() {
    state.loadStatus = 'loading'
    try {
      const service = usePermissionService()
      const permissions = await service.list(true)
      const answers = await Promise.all(permissions.map(permission => service.getItems(permission.code)))
      state.itemCodesByCode = Object.fromEntries(answers.map(answer => [answer.permissionCode, answer.itemCodes]))
      state.permissions = permissions
      state.loadStatus = 'ready'
    } catch {
      // The page shows "couldn't load" with Try again; the reason doesn't change what the person can do.
      state.loadStatus = 'error'
    }
  }

  /** Creates the main permission of a new group. It is a group only after saveItems puts something in it. */
  function createPermission(body: PermissionCreateRequest) {
    return usePermissionService().create(body)
  }

  /** Puts exactly these permissions in the group; an empty list ends the group and keeps the permission. */
  async function saveItems(code: string, itemCodes: string[]) {
    await usePermissionService().replaceItems(code, itemCodes)
    await loadGroups()
  }

  return { ...toRefs(state), groups, loadGroups, createPermission, saveItems }
})
