<template>
  <UDashboardSidebar
    collapsible
    :default-size="15"
    :min-size="15"
    :max-size="15"
    :collapsed-size="4"
    :ui="{
      root: 'overflow-hidden transition-[width] duration-200 ease-out motion-reduce:transition-none',
      body: 'overflow-x-hidden',
      footer: 'border-t border-default'
    }"
  >
    <template #header="{ collapsed }">
      <NuxtLink
        to="/"
        class="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-primary"
        :aria-label="t('nav.homeAria')"
      >
        <span class="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-inverted">
          <UIcon
            name="i-lucide-coffee"
            class="size-5"
          />
        </span>
        <span
          v-if="!collapsed"
          class="truncate font-medium text-highlighted"
        >
          Coffee Hub
        </span>
      </NuxtLink>

      <UDashboardSidebarCollapse
        v-if="!collapsed"
        class="ms-auto"
      />
    </template>

    <template #default="{ collapsed }">
      <UDashboardSidebarCollapse
        v-if="collapsed"
        class="mx-auto"
      />

      <UNavigationMenu
        :collapsed="collapsed"
        :items="navigationGroups"
        orientation="vertical"
        tooltip
        :ui="{ list: 'flex flex-col gap-1', link: 'py-2' }"
      />

      <!-- Settings sits at the bottom, just above the signed-in user (mt-auto pushes it down). -->
      <UNavigationMenu
        :collapsed="collapsed"
        :items="settingsItems"
        orientation="vertical"
        tooltip
        :ui="{ link: 'py-2' }"
        class="mt-auto"
      />
    </template>

    <!-- Only with a signed-in user: without one the footer would be an empty bar at the bottom. -->
    <template
      v-if="auth.session"
      #footer="{ collapsed }"
    >
      <UUser
        :name="collapsed ? undefined : employeeName"
        :description="collapsed ? undefined : roleLabel"
        :avatar="{ src: auth.photoUrl, alt: employeeName }"
        size="sm"
        class="min-w-0"
      />
    </template>
  </UDashboardSidebar>
</template>

<script setup lang="ts">
// Imports
import type { NavigationMenuItem } from '@nuxt/ui'
import { useAuthStore } from '~/store/auth'
import { HOME_LINK, SETTINGS_LINK } from '~/constant/NavigationConstant'
import type { AppLink } from '~/constant/NavigationConstant'

// Constants
const { t, locale } = useI18n()
const route = useRoute()
const auth = useAuthStore()
const { showLockedNotice } = useLockedNotice()

// Computed
const role = computed(() => auth.session?.employee.role)

const roleLabel = computed(() => (role.value ? pickLocalizedName(role.value.name, role.value.nameEn, locale.value) : ''))

const employeeName = computed(() => {
  const employee = auth.session?.employee
  return employee ? pickLocalizedName(employee.fullName, employee.fullNameEn, locale.value) : ''
})

// A computed (not a constant) so the labels change as soon as the language changes.
// Same pages as the Home cards (constant/NavigationConstant.ts).
const navigationGroups = computed<NavigationMenuItem[][]>(() => {
  const links = [HOME_LINK, ...featureLinks(role.value?.code)]
  return [[{ label: t('nav.general'), type: 'label' }, ...links.map(toMenuItem)]]
})

const settingsItems = computed<NavigationMenuItem[]>(() => [{
  label: t(SETTINGS_LINK.labelKey),
  icon: SETTINGS_LINK.icon,
  to: SETTINGS_LINK.to,
  // Also highlighted on its sub-pages (/settings/display ...), which the menu doesn't do by itself.
  active: route.path.startsWith(SETTINGS_LINK.to)
}])

// Functions
/**
 * One sidebar item, no sub-menu (owner's choice 2026-12-23): HR's pages (Employees, Attendance) are the cards
 * on the HR page, not menu entries.
 */
function toMenuItem(link: AppLink): NavigationMenuItem {
  if (isLinkLocked(link, auth.permissions)) return toLockedMenuItem(link)
  return {
    label: t(link.labelKey),
    icon: link.icon,
    to: link.to,
    // Dashboard, HR and the others stay highlighted on their card pages (e.g. /employees),
    // which the menu doesn't do by itself.
    active: link.sections ? isInLinkSection(link, route.path) : undefined
  }
}

/** A grey item with a padlock. It has no `to`, so a click opens the "can't access" popup instead of a page. */
function toLockedMenuItem(link: AppLink): NavigationMenuItem {
  const label = t(link.labelKey)
  return {
    label,
    icon: link.icon,
    trailingIcon: 'i-lucide-lock',
    class: 'opacity-60',
    ui: { linkTrailingIcon: 'size-4' },
    // The collapsed menu shows only icons, so its tooltip says why the item can't be opened.
    tooltip: { text: t('nav.lockedItem', { page: label }) },
    onSelect: () => showLockedNotice(label)
  }
}
</script>
