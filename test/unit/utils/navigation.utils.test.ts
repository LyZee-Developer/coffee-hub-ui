import { describe, expect, it } from 'vitest'
import { HR_LINK, SETTINGS_SECTIONS } from '~/constant/NavigationConstant'
import { featureLinks, isInLinkSection, reportSections } from '~/utils/NavigationUtils'

// While role checks are paused (PermissionUtils ROLE_CHECKS_PAUSED, owner's choice 2026-12-23) every role
// sees the owner's pages. When they come back, these tests change to "owner only" again.
describe('featureLinks', () => {
  it('shows Dashboard and HR before the shared pages', () => {
    expect(featureLinks('OWNER').map(link => link.to)).toEqual(['/dashboard', '/hr', '/sales', '/products', '/reports'])
  })

  it('shows the same pages to other roles while role checks are paused', () => {
    expect(featureLinks('ADMIN').map(link => link.to)).toEqual(['/dashboard', '/hr', '/sales', '/products', '/reports'])
    expect(featureLinks('CASHIER').map(link => link.to)).toEqual(['/dashboard', '/hr', '/sales', '/products', '/reports'])
  })
})

describe('reportSections', () => {
  it('gives both report cards while role checks are paused', () => {
    expect(reportSections('OWNER').map(link => link.to)).toEqual(['/reports/employees', '/reports/sales'])
    expect(reportSections('CASHIER').map(link => link.to)).toEqual(['/reports/employees', '/reports/sales'])
  })
})

describe('isInLinkSection', () => {
  it('is true on the link page, its card pages and pages under them', () => {
    expect(isInLinkSection(HR_LINK, '/hr')).toBe(true)
    expect(isInLinkSection(HR_LINK, '/hr/attendance')).toBe(true)
    expect(isInLinkSection(HR_LINK, '/employees')).toBe(true)
  })

  it('is false for other pages, even ones that start with the same letters', () => {
    expect(isInLinkSection(HR_LINK, '/hrx')).toBe(false)
    expect(isInLinkSection(HR_LINK, '/reports')).toBe(false)
  })
})

describe('SETTINGS_SECTIONS', () => {
  it('lists every settings page under /settings', () => {
    expect(SETTINGS_SECTIONS.map(section => section.to)).toEqual(['/settings/password', '/settings/business', '/settings/branch', '/settings/user-accounts', '/settings/roles', '/settings/permissions', '/settings/permission-groups', '/settings/user-permissions', '/settings/display'])
  })
})
