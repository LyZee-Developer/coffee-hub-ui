import type { PermissionStatusFilter } from '~/types/permission'

export const MODULE_PERMISSIONS = {
  employeeDashboard: 'dashboard.employee.view_module',
  employees: 'hr.employee.view',
  orders: 'sale.order.view',
  businessConfig: 'setting.business_config.view',
  branch: 'setting.branch.view',
  userAccounts: 'setting.user_account.view',
  roles: 'setting.role.view',
  permissions: 'setting.permission.view',
  permissionGroups: 'setting.permission_group.view',
  userPermissions: 'setting.user_permission.view'
} as const

export const PERMISSION_CODE_PATTERN = /^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)*$/
export const PERMISSION_CODE_MIN_LENGTH = 2

export const PERMISSION_MAX_LENGTH = {
  code: 50,
  description: 255
} as const

export const PERMISSION_STATUS_FILTERS: { value: PermissionStatusFilter, labelKey: string }[] = [
  { value: 'all', labelKey: 'permissions.filters.all' },
  { value: 'active', labelKey: 'permissions.filters.active' },
  { value: 'inactive', labelKey: 'permissions.filters.inactive' }
]

/** Permission codes of the employee buttons. Restore undoes a delete, so it needs the delete code. */
export const EMPLOYEE_ACTION_PERMISSIONS = {
  create: 'hr.employee.create',
  update: 'hr.employee.update',
  delete: 'hr.employee.delete'
} as const
