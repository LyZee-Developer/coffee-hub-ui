import type { EmployeeRole } from '~/types/auth'
import { canManageEmployees } from './PermissionUtils'
import {
  DASHBOARD_LINK,
  EMPLOYEE_REPORT_LINK,
  HR_LINK,
  SALE_REPORT_LINK,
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
 * The cards on the Reports page that this role may open.
 * @example reportSections('CASHIER').map(link => link.to) // ['/reports/sales']
 */
export function reportSections(role: EmployeeRole | null | undefined): AppLink[] {
  if (canManageEmployees(role)) {
    return [EMPLOYEE_REPORT_LINK, SALE_REPORT_LINK]
  }
  return [SALE_REPORT_LINK]
}

/**
 * Feature pages this role may open (Home not included), in menu order.
 * @example featureLinks('CASHIER').map(link => link.to) // ['/sales', '/products', '/reports']
 */
export function featureLinks(role: EmployeeRole | null | undefined): AppLink[] {
  const links: AppLink[] = []
  if (canManageEmployees(role)) {
    links.push(DASHBOARD_LINK, HR_LINK)
  }
  return [...links, ...SHARED_LINKS]
}
