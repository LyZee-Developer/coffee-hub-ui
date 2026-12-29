import { canOpenOwnerPages } from './PermissionUtils'
import type { MaybeRole } from './PermissionUtils'
import {
  DASHBOARD_LINK,
  EMPLOYEE_REPORT_LINK,
  HOME_LINK,
  HR_LINK,
  REPORTS_LINK,
  SALE_REPORT_LINK,
  SETTINGS_LINK,
  SETTINGS_SECTIONS,
  SHARED_LINKS
} from '~/constant/NavigationConstant'
import type { AppLink } from '~/constant/NavigationConstant'

/**
 * Functions that pick menu links for a role or a page. The links themselves are in constant/NavigationConstant.ts.
 */

/**
 * True when `path` is `basePath` or a page under it.
 * @example isUnderPath('/hr/attendance', '/hr') // true
 */
export function isUnderPath(path: string, basePath: string): boolean {
  return path === basePath || path.startsWith(`${basePath}/`)
}

/**
 * True when `path` is the link's own page or one of its card pages. The sidebar uses it to keep the item highlighted
 * there (the menu only does this by itself for exact matches); the route guard uses it for owner-only pages.
 * @example isInLinkSection(HR_LINK, '/employees') // true
 */
export function isInLinkSection(link: AppLink, path: string): boolean {
  const sectionPaths = (link.sections ?? []).map(section => section.to)
  return [link.to, ...sectionPaths].some(basePath => isUnderPath(path, basePath))
}

/**
 * True when the user may not open this link. A menu link such as HR is locked only when all its cards are locked.
 * For showing a padlock only, not security: the server must check permissions too.
 * @example isLinkLocked(SALE_LINK, ['hr.employee.view']) // true: Orders, its only card, needs 'sale.order.view'
 */
export function isLinkLocked(link: AppLink, permissions: readonly string[]): boolean {
  if (link.permission && !permissions.includes(link.permission)) return true
  if (!link.sections?.length) return false
  return link.sections.every(section => isLinkLocked(section, permissions))
}

/**
 * True when the user may not open the page at `path`, also when they type the address. Pages without a link are open.
 * @example isPathLocked('/orders', []) // true
 */
export function isPathLocked(path: string, permissions: readonly string[]): boolean {
  const menuLinks = [DASHBOARD_LINK, HR_LINK, ...SHARED_LINKS, SETTINGS_LINK]
  const cardLinks = [...menuLinks.flatMap(link => link.sections ?? []), ...SETTINGS_SECTIONS]
  // Cards first: /hr/attendance follows its own card's rule, not the one of /hr.
  const link = [...cardLinks, ...menuLinks].find(item => isUnderPath(path, item.to))
  return link ? isLinkLocked(link, permissions) : false
}

/**
 * The cards on the Reports page that this role may open.
 * @example reportSections('CASHIER').map(link => link.to) // ['/reports/sales']
 */
export function reportSections(role: MaybeRole): AppLink[] {
  if (canOpenOwnerPages(role)) {
    return [EMPLOYEE_REPORT_LINK, SALE_REPORT_LINK]
  }
  return [SALE_REPORT_LINK]
}

/**
 * Feature pages this role may open (Home not included), in menu order.
 * @example featureLinks('CASHIER').map(link => link.to) // ['/sales', '/products', '/reports']
 */
export function featureLinks(role: MaybeRole): AppLink[] {
  const links: AppLink[] = []
  if (canOpenOwnerPages(role)) {
    links.push(DASHBOARD_LINK, HR_LINK)
  }
  return [...links, ...SHARED_LINKS]
}

/** A page the feature search can find, with the menu it belongs to (null for a menu itself, e.g. HR). */
export interface SearchableFeature {
  link: AppLink
  menu: AppLink | null
}

/**
 * Every page this role can find in the top bar's search: each menu followed by its own pages.
 * @example searchableFeatures('OWNER').map(feature => feature.link.to) // ['/', '/dashboard', '/dashboard/employees', ...]
 */
export function searchableFeatures(role: MaybeRole): SearchableFeature[] {
  const withPages = (menu: AppLink, pages: AppLink[]): SearchableFeature[] => [
    { link: menu, menu: null },
    ...pages.map(link => ({ link, menu }))
  ]
  return [
    ...withPages(HOME_LINK, []),
    ...featureLinks(role).flatMap(menu => withPages(menu, menu === REPORTS_LINK ? reportSections(role) : menu.sections ?? [])),
    ...withPages(SETTINGS_LINK, SETTINGS_SECTIONS)
  ]
}
