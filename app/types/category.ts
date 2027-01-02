/** Types of the Category API (docs/features/05-menu/category-api-requests.md). */

export interface CategoryResponse {
  id: number
  name: string
  nameEn: string | null
  /** Place on the menu: smaller numbers come first. */
  sortOrder: number
  active: boolean
  createdAt: string
  createdBy: string | null
  updatedAt: string | null
  updatedBy: string | null
}

/** Body of create and update. An update replaces every field, so always send all of them. */
export interface CategoryRequest {
  name: string
  nameEn: string | null
  sortOrder: number
}

export interface CategoryStatusRequest {
  active: boolean
}

export interface CategoryListQuery {
  page: number
  size: number
  q?: string
  /** True for active categories, false for turned-off ones. The API has no "both". */
  active: boolean
}

export type CategoryStatusFilter = 'active' | 'inactive'

/** What the person searches and filters by on the Category page. */
export interface CategoryListFilters {
  q: string
  status: CategoryStatusFilter
}
