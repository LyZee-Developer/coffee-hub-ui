/** A page of a list, as the API sends it (Feature 1 contract, pagination). `page` counts from 0. */
export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}
