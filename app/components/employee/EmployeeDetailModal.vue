<!--
  "View information": one employee in a pop-up (owner's choice 2026-12-23).
  A profile header (avatar, names, code, role, status, login), then cards in the same groups as the form
  (personal, contact, work), the branches, and a quiet line saying when the record was created and changed.
  Uses the row the list already holds (the list and GET /employees/{id} send the same object, contract Phase 4).
  View only (owner's choice 2026-12-23): no Edit here; people edit with the pencil on the row or card.
-->
<template>
  <UModal
    :open="open"
    :title="employee ? pickLocalizedName(employee.fullName, employee.fullNameEn, locale) : ''"
    :description="employee?.employeeCode ?? ''"
    :ui="{ content: 'sm:max-w-3xl overflow-hidden' }"
    @update:open="value => emit('update:open', value)"
  >
    <!-- Own layout (like ConfirmModal); the title and description props above stay the dialog's accessible name. -->
    <template #content>
      <div
        v-if="employee"
        class="flex max-h-[calc(100dvh-2rem)] flex-col"
      >
        <!-- Profile header -->
        <header class="relative flex items-start gap-4 border-b border-default bg-elevated/50 px-5 py-5 sm:px-6">
          <PhotoAvatar
            :src="employeePhotoUrl(employee)"
            :name="employee.fullNameEn ?? employee.fullName"
            size="3xl"
            class="shrink-0 ring-4 ring-default"
          />
          <div class="min-w-0 flex-1 pe-8">
            <p
              class="truncate text-xl font-medium text-highlighted"
              aria-hidden="true"
            >
              {{ employee.fullName }}
            </p>
            <p
              v-if="employee.fullNameEn"
              class="truncate text-sm text-muted"
            >
              {{ employee.fullNameEn }}
            </p>
            <p class="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-default">
              <span class="font-medium tabular-nums">{{ employee.employeeCode }}</span>
              <span
                class="text-dimmed"
                aria-hidden="true"
              >·</span>
              <span>{{ roleName }}</span>
              <template v-if="employee.jobTitle">
                <span
                  class="text-dimmed"
                  aria-hidden="true"
                >·</span>
                <span class="text-muted">{{ employee.jobTitle }}</span>
              </template>
            </p>
            <div class="mt-3 flex flex-wrap items-center gap-2">
              <UBadge
                :color="employee.active ? 'success' : 'neutral'"
                variant="subtle"
                :icon="employee.active ? 'i-lucide-circle-check' : 'i-lucide-circle-pause'"
                :label="employee.active ? t('employees.status.active') : t('employees.status.inactive')"
              />
              <UBadge
                :color="employee.hasLogin ? 'info' : 'neutral'"
                variant="subtle"
                icon="i-lucide-key-round"
                :label="employee.hasLogin ? t('employees.login.has', { username: employee.username }) : t('employees.login.none')"
              />
            </div>
          </div>

          <UButton
            type="button"
            color="neutral"
            variant="ghost"
            icon="i-lucide-x"
            :aria-label="t('employees.detail.close')"
            class="absolute top-3 right-3"
            @click="emit('update:open', false)"
          />
        </header>

        <!-- Details -->
        <div class="flex flex-col gap-4 overflow-y-auto px-5 py-5 sm:px-6">
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <section
              v-for="group in groups"
              :key="group.title"
              class="rounded-xl p-4 ring ring-default"
            >
              <h3 class="mb-3 flex items-center gap-2 text-sm font-medium text-highlighted">
                <span class="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <UIcon
                    :name="group.icon"
                    class="size-4"
                    aria-hidden="true"
                  />
                </span>
                {{ group.title }}
              </h3>
              <dl class="grid grid-cols-2 gap-x-4 gap-y-3">
                <div
                  v-for="fact in group.facts"
                  :key="fact.label"
                  :class="['min-w-0', fact.wide && 'col-span-2']"
                >
                  <dt class="text-caption text-muted">
                    {{ fact.label }}
                  </dt>
                  <dd :class="['mt-0.5 break-words text-sm', fact.value ? 'text-highlighted' : 'text-dimmed']">
                    {{ fact.value ?? EMPTY_VALUE }}
                  </dd>
                </div>
              </dl>
            </section>

            <!-- Branches -->
            <section class="rounded-xl p-4 ring ring-default">
              <h3 class="mb-3 flex items-center gap-2 text-sm font-medium text-highlighted">
                <span class="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <UIcon
                    name="i-lucide-store"
                    class="size-4"
                    aria-hidden="true"
                  />
                </span>
                {{ t('employees.fields.branches') }}
              </h3>
              <EmployeeBranchList :employee="employee" />
            </section>
          </div>

          <!-- Who saved the record and when: useful, but not what people open this for. -->
          <p class="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-muted">
            <span class="inline-flex items-center gap-1.5">
              <UIcon
                name="i-lucide-calendar-plus"
                class="size-3.5"
                aria-hidden="true"
              />
              {{ createdLine }}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <UIcon
                name="i-lucide-history"
                class="size-3.5"
                aria-hidden="true"
              />
              {{ updatedLine }}
            </span>
          </p>
        </div>

        <footer class="flex justify-end gap-2 border-t border-default px-5 py-3 sm:px-6">
          <UButton
            type="button"
            color="neutral"
            variant="outline"
            :label="t('employees.detail.close')"
            @click="emit('update:open', false)"
          />
        </footer>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
// Imports
import PhotoAvatar from '~/components/common/PhotoAvatar.vue'
import EmployeeBranchList from '~/components/employee/EmployeeBranchList.vue'
import type { EmployeeResponse } from '~/types/employee'

// Constants
const props = defineProps<{
  open: boolean
  employee: EmployeeResponse | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const { t, locale } = useI18n()

/** Shown when the employee has no value for a fact. */
const EMPTY_VALUE = '—'

// Computed
const roleName = computed(() => {
  const role = props.employee?.role
  return role ? pickLocalizedName(role.name, role.nameEn, locale.value) : t('employees.noRole')
})

/** The cards, in the same groups as the form. The names are in the header, so they are not repeated here. */
const groups = computed(() => {
  const employee = props.employee
  if (!employee) return []
  return [
    {
      title: t('employees.form.personal'),
      icon: 'i-lucide-user',
      facts: [
        { label: t('employees.fields.gender'), value: t(`employees.gender.${employee.gender}`) },
        { label: t('employees.fields.dateOfBirth'), value: formatDay(employee.dateOfBirth) },
        { label: t('employees.fields.cardIdentityNo'), value: formatSavedIdCard(employee.cardIdentityNo), wide: true }
      ]
    },
    {
      title: t('employees.form.contact'),
      icon: 'i-lucide-phone',
      facts: [
        { label: t('employees.fields.phone1'), value: formatSavedPhone(employee.phone1) },
        { label: t('employees.fields.phone2'), value: formatSavedPhone(employee.phone2) },
        { label: t('employees.fields.address'), value: employee.address, wide: true }
      ]
    },
    {
      title: t('employees.form.work'),
      icon: 'i-lucide-briefcase',
      facts: [
        { label: t('employees.fields.role'), value: roleName.value },
        { label: t('employees.fields.jobTitle'), value: employee.jobTitle },
        { label: t('employees.fields.hireDate'), value: formatDay(employee.hireDate) },
        { label: t('employees.fields.endDate'), value: formatDay(employee.endDate) }
      ]
    }
  ]
})

/** "Created 23 Dec 2026, 21:41", plus "by <username>" when someone was signed in (null while sign-in is paused). */
const createdLine = computed(() => {
  const employee = props.employee
  if (!employee) return ''
  const when = formatDateTime(employee.createdAt, locale.value) ?? EMPTY_VALUE
  return employee.createdBy
    ? t('employees.detail.createdBy', { when, who: employee.createdBy })
    : t('employees.detail.created', { when })
})

/** "Last changed …", or "Not changed since it was created". */
const updatedLine = computed(() => {
  const employee = props.employee
  if (!employee?.updatedAt) return t('employees.detail.notChanged')
  const when = formatDateTime(employee.updatedAt, locale.value) ?? EMPTY_VALUE
  return employee.updatedBy
    ? t('employees.detail.updatedBy', { when, who: employee.updatedBy })
    : t('employees.detail.updated', { when })
})

// Functions
/**
 * "15 Mar 2000" for a 'YYYY-MM-DD' date, or null. Read as a local date (parseIsoDate), because
 * new Date('2000-03-15') means midnight UTC and can show the day before in some time zones.
 */
function formatDay(isoDate: string | null): string | null {
  return formatShortDate(parseIsoDate(isoDate), locale.value)
}
</script>
