import { MODULE_PERMISSIONS } from "~/constant/PermissionConstant";

export interface AppLink {
  labelKey: string;
  descriptionKey: string;
  icon: string;
  to: string;
  permission?: string;
  sections?: AppLink[];
}

export const HOME_LINK: AppLink = {
  labelKey: "nav.home",
  descriptionKey: "home.cards.home",
  icon: "i-lucide-house",
  to: "/",
};

export const DASHBOARD_SECTIONS: AppLink[] = [
  {
    labelKey: "dashboard.employees.title",
    descriptionKey: "dashboard.employees.description",
    icon: "i-lucide-chart-pie",
    to: "/dashboard/employees",
    permission: MODULE_PERMISSIONS.employeeDashboard,
  },
];

export const DASHBOARD_LINK: AppLink = {
  labelKey: "nav.dashboard",
  descriptionKey: "home.cards.dashboard",
  icon: "i-lucide-layout-dashboard",
  to: "/dashboard",
  sections: DASHBOARD_SECTIONS,
};

export const HR_SECTIONS: AppLink[] = [
  {
    labelKey: "nav.employees",
    descriptionKey: "home.cards.employees",
    icon: "i-lucide-users",
    to: "/employees",
    permission: MODULE_PERMISSIONS.employees,
  },
  {
    labelKey: "hr.attendance.title",
    descriptionKey: "hr.attendance.description",
    icon: "i-lucide-calendar-check",
    to: "/hr/attendance",
  },
];

export const HR_LINK: AppLink = {
  labelKey: "nav.hr",
  descriptionKey: "home.cards.hr",
  icon: "i-lucide-id-card",
  to: "/hr",
  sections: HR_SECTIONS,
};

export const SALE_SECTIONS: AppLink[] = [
  {
    labelKey: "nav.orders",
    descriptionKey: "home.cards.orders",
    icon: "i-lucide-receipt",
    to: "/orders",
    permission: MODULE_PERMISSIONS.orders,
  },
];

export const SALE_LINK: AppLink = {
  labelKey: "nav.sale",
  descriptionKey: "home.cards.sale",
  icon: "i-lucide-shopping-cart",
  to: "/sales",
  sections: SALE_SECTIONS,
};

export const PRODUCT_SECTIONS: AppLink[] = [
  {
    labelKey: "nav.categories",
    descriptionKey: "home.cards.categories",
    icon: "i-lucide-shapes",
    to: "/categories",
  },
  {
    labelKey: "nav.menu",
    descriptionKey: "home.cards.menu",
    icon: "i-lucide-coffee",
    to: "/menu",
  },
  {
    labelKey: "nav.inventory",
    descriptionKey: "home.cards.inventory",
    icon: "i-lucide-package",
    to: "/inventory",
  },
];

export const PRODUCT_LINK: AppLink = {
  labelKey: "nav.product",
  descriptionKey: "home.cards.product",
  icon: "i-lucide-boxes",
  to: "/products",
  sections: PRODUCT_SECTIONS,
};

export const EMPLOYEE_REPORT_LINK: AppLink = {
  labelKey: "reports.employees.title",
  descriptionKey: "reports.employees.description",
  icon: "i-lucide-file-user",
  to: "/reports/employees",
};

export const SALE_REPORT_LINK: AppLink = {
  labelKey: "reports.sales.title",
  descriptionKey: "reports.sales.description",
  icon: "i-lucide-file-chart-column",
  to: "/reports/sales",
};

export const REPORTS_LINK: AppLink = {
  labelKey: "nav.reports",
  descriptionKey: "home.cards.reports",
  icon: "i-lucide-chart-column",
  to: "/reports",
  sections: [EMPLOYEE_REPORT_LINK, SALE_REPORT_LINK],
};

export const SHARED_LINKS: AppLink[] = [SALE_LINK, PRODUCT_LINK, REPORTS_LINK];

export const OWNER_ONLY_LINKS: AppLink[] = [
  DASHBOARD_LINK,
  HR_LINK,
  EMPLOYEE_REPORT_LINK,
];

export const SETTINGS_LINK: AppLink = {
  labelKey: "nav.settings",
  descriptionKey: "settings.subtitle",
  icon: "i-lucide-settings",
  to: "/settings",
};

export const SETTINGS_SECTIONS: AppLink[] = [
  {
    labelKey: "settings.password.title",
    descriptionKey: "settings.password.description",
    icon: "i-lucide-key-round",
    to: "/settings/password",
  },
  {
    labelKey: "settings.business.title",
    descriptionKey: "settings.business.description",
    icon: "i-lucide-building-2",
    to: "/settings/business",
    permission: MODULE_PERMISSIONS.businessConfig,
  },
  {
    labelKey: "settings.branch.title",
    descriptionKey: "settings.branch.description",
    icon: "i-lucide-store",
    to: "/settings/branch",
    permission: MODULE_PERMISSIONS.branch,
  },
  {
    labelKey: "settings.userAccounts.title",
    descriptionKey: "settings.userAccounts.description",
    icon: "i-lucide-user-key",
    to: "/settings/user-accounts",
    permission: MODULE_PERMISSIONS.userAccounts,
  },
  {
    labelKey: "settings.roles.title",
    descriptionKey: "settings.roles.description",
    icon: "i-lucide-users",
    to: "/settings/roles",
    permission: MODULE_PERMISSIONS.roles,
  },
  {
    labelKey: "settings.permissions.title",
    descriptionKey: "settings.permissions.description",
    icon: "i-lucide-shield-check",
    to: "/settings/permissions",
    permission: MODULE_PERMISSIONS.permissions,
  },
  {
    labelKey: "settings.permissionGroups.title",
    descriptionKey: "settings.permissionGroups.description",
    icon: "i-lucide-folder-lock",
    to: "/settings/permission-groups",
    permission: MODULE_PERMISSIONS.permissionGroups,
  },
  {
    labelKey: "settings.userPermissions.title",
    descriptionKey: "settings.userPermissions.description",
    icon: "i-lucide-user-cog",
    to: "/settings/user-permissions",
    permission: MODULE_PERMISSIONS.userPermissions,
  },
  {
    labelKey: "settings.display.title",
    descriptionKey: "settings.display.description",
    icon: "i-lucide-sun-moon",
    to: "/settings/display",
  },
];
