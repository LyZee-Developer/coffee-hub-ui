import { describe, expect, it } from 'vitest'
import { DASHBOARD_LINK, HR_LINK, PRODUCT_LINK, SALE_LINK, SETTINGS_SECTIONS } from '~/constant/NavigationConstant'
import { MODULE_PERMISSIONS } from '~/constant/PermissionConstant'
import { featureLinks, isInLinkSection, isLinkLocked, isPathLocked, reportSections, searchableFeatures } from '~/utils/NavigationUtils'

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

describe('PRODUCT_LINK', () => {
  it('has a card for Category, Menu and Inventory, and stays highlighted on their pages', () => {
    expect(PRODUCT_LINK.sections?.map(section => section.to)).toEqual(['/categories', '/menu', '/inventory'])
    expect(isInLinkSection(PRODUCT_LINK, '/categories')).toBe(true)
  })
})

describe('SETTINGS_SECTIONS', () => {
  it('lists every settings page under /settings', () => {
    expect(SETTINGS_SECTIONS.map(section => section.to)).toEqual(['/settings/password', '/settings/business', '/settings/branch', '/settings/user-accounts', '/settings/roles', '/settings/permissions', '/settings/permission-groups', '/settings/user-permissions', '/settings/display'])
  })
})

describe('isLinkLocked', () => {
  it('locks a menu when the user has none of its cards', () => {
    expect(isLinkLocked(SALE_LINK, [])).toBe(true)
    expect(isLinkLocked(DASHBOARD_LINK, [MODULE_PERMISSIONS.employees])).toBe(true)
  })

  it('opens a menu when the user has the permission of a card', () => {
    expect(isLinkLocked(SALE_LINK, [MODULE_PERMISSIONS.orders])).toBe(false)
  })

  it('keeps a menu open while one of its cards needs no permission', () => {
    expect(isLinkLocked(HR_LINK, [])).toBe(false)
    expect(isLinkLocked(PRODUCT_LINK, [])).toBe(false)
  })

  it('needs the exact code: another code of the same module does not open it', () => {
    expect(isLinkLocked(SALE_LINK, ['sale.order.update'])).toBe(true)
  })
})

describe('isPathLocked', () => {
  it('locks a page, the pages under it and its menu page', () => {
    expect(isPathLocked('/orders', [])).toBe(true)
    expect(isPathLocked('/orders/12', [])).toBe(true)
    expect(isPathLocked('/sales', [])).toBe(true)
  })

  it('opens the page with its permission', () => {
    expect(isPathLocked('/employees', [])).toBe(true)
    expect(isPathLocked('/employees', [MODULE_PERMISSIONS.employees])).toBe(false)
  })

  it('gives each settings page its own permission', () => {
    const pages: [string, string][] = [
      ['/settings/business', 'setting.business_config.view'],
      ['/settings/branch', 'setting.branch.view'],
      ['/settings/user-accounts', 'setting.user_account.view'],
      ['/settings/roles', 'setting.role.view'],
      ['/settings/permissions', 'setting.permission.view'],
      ['/settings/permission-groups', 'setting.permission_group.view'],
      ['/settings/user-permissions', 'setting.user_permission.view']
    ]
    const allCodes = pages.map(([, code]) => code)
    for (const [path, code] of pages) {
      expect(isPathLocked(path, [code])).toBe(false)
      expect(isPathLocked(path, allCodes.filter(other => other !== code))).toBe(true)
    }
  })

  it('leaves pages without a permission open', () => {
    for (const path of ['/', '/no-access', '/hr', '/hr/attendance', '/menu', '/settings', '/settings/password', '/settings/display']) {
      expect(isPathLocked(path, [])).toBe(false)
    }
  })
})

describe('searchableFeatures', () => {
  const features = searchableFeatures('OWNER')

  it('lists every menu and page once', () => {
    const paths = features.map(feature => feature.link.to)
    expect(new Set(paths).size).toBe(paths.length)
    expect(paths).toEqual(expect.arrayContaining(['/', '/hr', '/employees', '/orders', '/reports/sales', '/settings', ...SETTINGS_SECTIONS.map(section => section.to)]))
  })

  it('says which menu a page is in', () => {
    const menuOf = (path: string) => features.find(feature => feature.link.to === path)?.menu?.to ?? null
    expect(menuOf('/employees')).toBe('/hr')
    expect(menuOf('/settings/roles')).toBe('/settings')
    expect(menuOf('/hr')).toBeNull()
  })
})
