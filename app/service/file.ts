import type { FileResponse, FileUpdateRequest, FileUploadRequest } from '~/types/file'

/**
 * HTTP calls for /files (file-api-requests.md): files of any feature. One function per endpoint the UI uses.
 * Stateless: no store, no navigation. On failure each function throws the FetchError from `useApi()`.
 * Call it inside store actions, not at module level.
 */
export function useFileService() {
  const api = useApi()

  /** The files of one object, sorted by sortOrder, then id. GET /files */
  function list(type: string, objectId: number) {
    return api<FileResponse[]>('/files', { query: { type, objectId } })
  }

  /** Uploads one file. The object must be saved already. POST /files (201) */
  function upload(request: FileUploadRequest) {
    // form-data, not JSON. The browser sets the Content-Type header itself; setting it by hand breaks the upload.
    const body = new FormData()
    body.append('file', request.file)
    body.append('type', request.type)
    body.append('objectId', String(request.objectId))
    body.append('sortOrder', String(request.sortOrder))
    return api<FileResponse>('/files', { method: 'POST', body })
  }

  /** Changes the description and the order. PUT /files/{id} */
  function update(id: number, body: FileUpdateRequest) {
    return api<FileResponse>(`/files/${id}`, { method: 'PUT', body })
  }

  /** Switches a file off: it can't be opened any more. DELETE /files/{id} */
  function remove(id: number) {
    return api<null>(`/files/${id}`, { method: 'DELETE' })
  }

  return { list, upload, update, remove }
}
