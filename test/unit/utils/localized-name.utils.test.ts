import { describe, expect, it } from 'vitest'
import { pickLocalizedName } from '~/utils/LocalizedNameUtils'

describe('pickLocalizedName', () => {
  it('shows the Khmer name in Khmer', () => {
    expect(pickLocalizedName('សុខា', 'Sokha', 'km')).toBe('សុខា')
  })

  it('shows the English name in English', () => {
    expect(pickLocalizedName('សុខា', 'Sokha', 'en')).toBe('Sokha')
  })

  it('falls back to the Khmer name when the English name is null or blank', () => {
    expect(pickLocalizedName('សុខា', null, 'en')).toBe('សុខា')
    expect(pickLocalizedName('សុខា', '  ', 'en')).toBe('សុខា')
  })
})
