import { describe, expect, it } from 'vitest'
import { formatFileSize, getFileExtension, isAcceptedFileType, isFileTooLarge } from '~/utils/FileUtils'

// readFileAsDataUrl and downloadBlob need a real browser (FileReader, DOM); they aren't covered here.

describe('formatFileSize', () => {
  it('picks the right unit', () => {
    expect(formatFileSize(0)).toBe('0 B')
    expect(formatFileSize(512)).toBe('512 B')
    expect(formatFileSize(1536)).toBe('1.5 KB')
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5 MB')
    expect(formatFileSize(1.25 * 1024 ** 3, 2)).toBe('1.25 GB')
  })

  it('treats negative or broken sizes as 0', () => {
    expect(formatFileSize(-1)).toBe('0 B')
    expect(formatFileSize(Number.NaN)).toBe('0 B')
  })
})

describe('getFileExtension', () => {
  it('returns the last extension in lower case', () => {
    expect(getFileExtension('Menu.Final.PDF')).toBe('pdf')
  })

  it('returns empty text when there is no extension', () => {
    expect(getFileExtension('README')).toBe('')
    expect(getFileExtension('.env')).toBe('')
    expect(getFileExtension('photo.')).toBe('')
  })
})

describe('isAcceptedFileType', () => {
  const photo = { name: 'latte.JPG', type: 'image/jpeg' }
  const menu = { name: 'menu.pdf', type: 'application/pdf' }

  it('matches extensions, exact types and groups', () => {
    expect(isAcceptedFileType(menu, ['.pdf'])).toBe(true)
    expect(isAcceptedFileType(menu, ['application/pdf'])).toBe(true)
    expect(isAcceptedFileType(photo, ['image/*'])).toBe(true)
    expect(isAcceptedFileType(photo, ['.jpg'])).toBe(true)
  })

  it('refuses anything else', () => {
    expect(isAcceptedFileType(menu, ['image/*', '.png'])).toBe(false)
    expect(isAcceptedFileType(photo, [])).toBe(false)
  })
})

describe('isFileTooLarge', () => {
  it('compares with the limit (the limit itself is allowed)', () => {
    expect(isFileTooLarge({ size: 100 }, 100)).toBe(false)
    expect(isFileTooLarge({ size: 101 }, 100)).toBe(true)
  })
})
