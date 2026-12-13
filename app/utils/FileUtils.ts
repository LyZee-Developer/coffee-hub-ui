import { roundTo } from './NumberUtils'

/**
 * File helpers for uploads and downloads. The checks work on `{ name, type, size }`, so they accept a
 * browser `File` and are easy to test. Upload checks here are for quick feedback only: the server must
 * check type and size again.
 * `readFileAsDataUrl` and `downloadBlob` need a browser: call them from event handlers (client only).
 */

/** The parts of a `File` the checks need. */
export interface FileDescription {
  name: string
  type: string
  size: number
}

const BYTES_PER_KB = 1024
const SIZE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB']

/**
 * Human-readable size with binary units (1 KB = 1024 bytes).
 * @example formatFileSize(0) // '0 B'
 * @example formatFileSize(1536) // '1.5 KB'
 * @example formatFileSize(5 * 1024 * 1024) // '5 MB'
 */
export function formatFileSize(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(BYTES_PER_KB)), SIZE_UNITS.length - 1)
  const value = roundTo(bytes / BYTES_PER_KB ** unitIndex, decimals)
  return `${value} ${SIZE_UNITS[unitIndex]}`
}

/**
 * Extension in lower case without the dot, or '' when there is none.
 * @example getFileExtension('Menu.Final.PDF') // 'pdf'
 * @example getFileExtension('.env') // ''
 */
export function getFileExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf('.')
  if (dotIndex <= 0 || dotIndex === fileName.length - 1) return ''
  return fileName.slice(dotIndex + 1).toLowerCase()
}

/**
 * True when the file matches one of the accepted types, written like an `<input accept>` list:
 * an extension ('.pdf'), an exact MIME type ('image/png') or a group ('image/*').
 * @example isAcceptedFileType(file, ['image/*', '.pdf'])
 */
export function isAcceptedFileType(file: Pick<FileDescription, 'name' | 'type'>, accept: readonly string[]): boolean {
  const extension = getFileExtension(file.name)
  const mimeType = file.type.toLowerCase()
  return accept.some((rule) => {
    const normalizedRule = rule.trim().toLowerCase()
    if (normalizedRule.startsWith('.')) return normalizedRule.slice(1) === extension
    if (normalizedRule.endsWith('/*')) return mimeType.startsWith(normalizedRule.slice(0, -1))
    return normalizedRule === mimeType
  })
}

/**
 * True when the file is bigger than `maxBytes`.
 * @example isFileTooLarge(file, 5 * 1024 * 1024) // over 5 MB?
 */
export function isFileTooLarge(file: Pick<FileDescription, 'size'>, maxBytes: number): boolean {
  return file.size > maxBytes
}

/**
 * Reads a file into a `data:` URL, e.g. to preview an image before uploading. Browser only.
 * @example const previewUrl = await readFileAsDataUrl(file)
 */
export function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('The file could not be read.'))
    reader.readAsDataURL(file)
  })
}

/**
 * Saves data as a file through the browser's download (e.g. an exported report). Browser only.
 * @example downloadBlob(new Blob([csv], { type: 'text/csv' }), 'employees.csv')
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Free the memory once the browser has started the download.
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

/** Most characters a saved file name keeps. */
const MAX_FILE_NAME_LENGTH = 100

/** Cells starting with these could run as a formula when the CSV is opened in Excel. */
const CSV_FORMULA_START = /^[=+\-@\t\r]/

/**
 * The name without its extension.
 * @example getFileBaseName('Menu.Final.pdf') // 'Menu.Final'
 */
export function getFileBaseName(fileName: string): string {
  const lastDot = fileName.lastIndexOf('.')
  return lastDot <= 0 ? fileName : fileName.slice(0, lastDot)
}

/**
 * True when the browser says the file is an image.
 * @example isImageFile({ type: 'image/png' }) // true
 */
export function isImageFile(file: Pick<FileDescription, 'type'>): boolean {
  return file.type.startsWith('image/')
}

/**
 * Megabytes to bytes, for size limits.
 * @example megabytesToBytes(5) // 5242880
 */
export function megabytesToBytes(megabytes: number): number {
  return megabytes * BYTES_PER_KB * BYTES_PER_KB
}

/**
 * The file's text content (UTF-8), e.g. an imported CSV.
 */
export function readFileAsText(file: Blob): Promise<string> {
  return file.text()
}

/**
 * A name that is safe to download or upload with: no folders, only letters, digits, dot, dash and underscore.
 * @example toSafeFileName('../my menu (1).pdf') // 'my_menu__1_.pdf'
 */
export function toSafeFileName(fileName: string): string {
  const lastPart = fileName.split(/[/\\]/).pop() ?? ''
  const safe = lastPart.trim().replace(/[^\w.-]/g, '_').replace(/^\.+/, '')
  return safe === '' ? 'file' : safe.slice(0, MAX_FILE_NAME_LENGTH)
}

/**
 * Starts a download of some text.
 * @example downloadText(JSON.stringify(data), 'backup.json', 'application/json')
 */
export function downloadText(content: string, fileName: string, mimeType = 'text/plain;charset=utf-8'): void {
  downloadBlob(new Blob([content], { type: mimeType }), fileName)
}

/** One column of a CSV export: its header and how to read the cell from a row. */
export interface CsvColumn<T> {
  header: string
  value: (row: T) => string | number | boolean | null | undefined
}

/**
 * CSV text for a list of rows. Quotes and commas are escaped, and text that starts like a formula gets a leading
 * apostrophe, so a name such as "=HYPERLINK(...)" cannot run when the file is opened in Excel.
 * @example toCsv(employees, [{ header: 'Name', value: e => e.fullName }, { header: 'Role', value: e => e.role }])
 */
export function toCsv<T>(rows: readonly T[], columns: readonly CsvColumn<T>[]): string {
  const headerLine = columns.map(column => toCsvCell(column.header)).join(',')
  const dataLines = rows.map(row => columns.map(column => toCsvCell(column.value(row))).join(','))
  return [headerLine, ...dataLines].join('\r\n')
}

/**
 * Downloads rows as a CSV file that Excel opens with the right characters (Khmer included).
 * @example downloadCsv(employees, columns, 'employees.csv')
 */
export function downloadCsv<T>(rows: readonly T[], columns: readonly CsvColumn<T>[], fileName: string): void {
  // The byte order mark tells Excel the file is UTF-8.
  downloadText('﻿' + toCsv(rows, columns), fileName, 'text/csv;charset=utf-8')
}

function toCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return ''
  let text = String(value)
  if (typeof value === 'string' && CSV_FORMULA_START.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}
