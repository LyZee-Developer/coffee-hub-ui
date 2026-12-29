
export const ROLE_CODE_PATTERN = /^[A-Za-z0-9_]+$/
export const ROLE_CODE_MIN_LENGTH = 2

export const ROLE_CODES_WITH_ALL_PERMISSIONS = ['ADMIN', 'OWNER']

export const BUILT_IN_ROLE_CODES = [...ROLE_CODES_WITH_ALL_PERMISSIONS, 'MANAGER', 'CASHIER']

export const ROLE_MAX_LENGTH = {
  code: 50,
  name: 80,
  nameEn: 80,
  description: 255
} as const
