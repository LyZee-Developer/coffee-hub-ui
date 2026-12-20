import { describe, expect, it } from 'vitest'
import { featureLinks, SETTINGS_SECTIONS } from '~/utils/NavigationUtils'

describe('featureLinks', () => {
  it('shows Employees to the owner only', () => {
    expect(featureLinks('OWNER').map(link => link.to)).toContain('/employees')
    expect(featureLinks('CASHIER').map(link => link.to)).not.toContain('/employees')
  })

  it('lists the planned pages for every role, in menu order', () => {
    expect(featureLinks('MANAGER').map(link => link.to)).toEqual(['/orders', '/menu', '/inventory', '/reports'])
  })
})

describe('SETTINGS_SECTIONS', () => {
  it('lists every settings page under /settings', () => {
    expect(SETTINGS_SECTIONS.map(section => section.to)).toEqual(['/settings/password', '/settings/shifts', '/settings/branch', '/settings/display'])
  })
})
