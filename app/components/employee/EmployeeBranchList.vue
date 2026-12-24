<!--
  An employee's branches as small badges. An owner has no branch links because an owner works in every branch
  (contract Phase 4), so it shows "All branches". Shows at most `limit` names, then "+N".
-->
<template>
  <div class="flex flex-wrap items-center gap-1">
    <UBadge
      v-if="isOwner(employee.role?.code)"
      color="primary"
      variant="subtle"
      icon="i-lucide-store"
      :label="t('employees.branches.all')"
    />
    <span
      v-else-if="employee.branches.length === 0"
      class="text-muted"
    >{{ t('employees.branches.none') }}</span>
    <template v-else>
      <UBadge
        v-for="branch in shownBranches"
        :key="branch.id"
        color="neutral"
        variant="soft"
        :label="pickLocalizedName(branch.name, branch.nameEn, locale)"
      />
      <UBadge
        v-if="hiddenCount > 0"
        color="neutral"
        variant="outline"
        :label="t('employees.branches.more', { count: hiddenCount })"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
// Imports
import type { EmployeeResponse } from '~/types/employee'

// Constants
const props = withDefaults(defineProps<{
  employee: EmployeeResponse
  /** How many branch names to show before "+N"; leave out to show them all. */
  limit?: number
}>(), {
  limit: Number.POSITIVE_INFINITY
})

const { t, locale } = useI18n()

// Computed
const shownBranches = computed(() => props.employee.branches.slice(0, props.limit))
const hiddenCount = computed(() => props.employee.branches.length - shownBranches.value.length)
</script>
