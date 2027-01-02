export const CATEGORY_MAX_LENGTH = {
  name: 100,
  nameEn: 100
} as const

/** The biggest whole number the server can store; a bigger one is refused as a broken request. */
export const CATEGORY_MAX_SORT_ORDER = 2_147_483_647

/** Wait after the last key before searching, so not every letter asks the server. */
export const CATEGORY_SEARCH_DELAY_MS = 300
