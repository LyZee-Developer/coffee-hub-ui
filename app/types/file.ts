/**
 * File types, mirroring docs/features/04-organisation/file-api-requests.md.
 * `type` says which feature a file belongs to (e.g. EMPLOYEE); `objectId` is the id of the row there.
 */

/** One uploaded file. */
export interface FileResponse {
  id: number
  type: string
  objectId: number
  originalName: string
  /** Decided by the server from the content. */
  contentType: string
  sizeBytes: number
  description: string | null
  /** Smaller numbers come first. */
  sortOrder: number
  /** Comes after the API base, e.g. /files/7/content. Use apiFileUrl() to show it. */
  url: string
  active: boolean
  createdAt: string
  createdBy: string | null
  updatedAt: string | null
  updatedBy: string | null
}

/** Sent as form-data by POST /files. */
export interface FileUploadRequest {
  file: File
  type: string
  objectId: number
  sortOrder: number
}

/** Body of PUT /files/{id}. A null description removes the one the file had. */
export interface FileUpdateRequest {
  description: string | null
  sortOrder: number
}

/** An image as it comes inside another answer, e.g. EmployeeResponse.images. */
export interface ImageSummary {
  id: number
  /** Comes after the API base, e.g. /files/7/content. Use apiFileUrl() to show it. */
  url: string
  description: string | null
}

/**
 * What a form does with a photo when it is saved:
 * undefined = keep it as it is, null = remove it, a File = replace it with this one.
 */
export type PhotoChange = File | null | undefined
