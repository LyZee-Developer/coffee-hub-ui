import type { EmployeeRole } from '~/types/auth'
import { canManageEmployees } from './PermissionUtils'

/**
 * The app's main pages, shared by the sidebar and the Home cards so both always list the same pages.
 * `labelKey` and `descriptionKey` are translation keys (i18n/locales/<code>/app.json).
 */
export interface AppLink {
  labelKey: string
  descriptionKey: string
  icon: string
  to: string
}

export const HOME_LINK: AppLink = {
  labelKey: 'nav.home', descriptionKey: 'home.cards.home', icon: 'i-lucide-house', to: '/'
}

/** Owner only (Feature 2). The route guard enforces it too; this only hides the link. */
const EMPLOYEES_LINK: AppLink = {
  labelKey: 'nav.employees', descriptionKey: 'home.cards.employees', icon: 'i-lucide-users', to: '/employees'
}

/** Planned features; for now each page shows a "coming soon" message (pages/orders.vue ...). */
const PLANNED_LINKS: AppLink[] = [
  { labelKey: 'nav.orders', descriptionKey: 'home.cards.orders', icon: 'i-lucide-receipt', to: '/orders' },
  { labelKey: 'nav.menu', descriptionKey: 'home.cards.menu', icon: 'i-lucide-coffee', to: '/menu' },
  { labelKey: 'nav.inventory', descriptionKey: 'home.cards.inventory', icon: 'i-lucide-package', to: '/inventory' },
  { labelKey: 'nav.reports', descriptionKey: 'home.cards.reports', icon: 'i-lucide-chart-column', to: '/reports' }
]

/** Settings, in its own group at the end of the sidebar (not a Home card). */
export const SETTINGS_LINK: AppLink = {
  labelKey: 'nav.settings', descriptionKey: 'settings.subtitle', icon: 'i-lucide-settings', to: '/settings'
}

/**
 * The cards on the Settings page, one per kind of setting.
 * Only "Language and display" works today; the others show a "coming soon" page until their feature is built.
 */
export const SETTINGS_SECTIONS: AppLink[] = [
  { labelKey: 'settings.password.title', descriptionKey: 'settings.password.description', icon: 'i-lucide-key-round', to: '/settings/password' },
  { labelKey: 'settings.shifts.title', descriptionKey: 'settings.shifts.description', icon: 'i-lucide-clock', to: '/settings/shifts' },
  { labelKey: 'settings.shop.title', descriptionKey: 'settings.shop.description', icon: 'i-lucide-store', to: '/settings/shop' },
  { labelKey: 'settings.display.title', descriptionKey: 'settings.display.description', icon: 'i-lucide-sun-moon', to: '/settings/display' }
]

/**
 * Feature pages this role may open (Home not included), in menu order.
 * @example featureLinks('CASHIER').map(link => link.to) // ['/orders', '/menu', '/inventory', '/reports']
 */
export function featureLinks(role: EmployeeRole | null | undefined): AppLink[] {
  const links: AppLink[] = []
  if (canManageEmployees(role)) {
    links.push(EMPLOYEES_LINK)
  }
  return [...links, ...PLANNED_LINKS]
}
