<!--
  Draws permissions as a tree: each one's children are indented below it. It draws itself again for each level.
  The arrow before a parent shows or hides what is below it. Which ones are open is kept by the component
  that uses the tree (v-model:expanded-codes), so it can open a branch itself, e.g. to show a new permission.
  The slot draws one row, so the list (with buttons) and the role screen (with tick boxes) share this file.
-->
<template>
  <ul class="flex flex-col gap-1">
    <li
      v-for="node in nodes"
      :key="node.permission.code"
      class="min-w-0"
    >
      <div class="flex items-center gap-1">
        <UButton
          v-if="node.children.length > 0"
          type="button"
          color="neutral"
          variant="ghost"
          size="xs"
          :icon="isExpanded(node) ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
          :aria-label="t('permissions.actions.showBelowAria', { name: node.permission.description })"
          :aria-expanded="isExpanded(node)"
          @click="toggle(node)"
        />
        <!-- Same width as the arrow, so rows with and without one line up. -->
        <span
          v-else
          class="w-6 shrink-0"
          aria-hidden="true"
        />
        <div class="min-w-0 flex-1">
          <slot :node="node" />
        </div>
      </div>
      <PermissionTree
        v-if="node.children.length > 0 && isExpanded(node)"
        v-model:expanded-codes="expandedCodes"
        :nodes="node.children"
        class="ms-3 mt-1 border-s border-default ps-1 sm:ps-3"
      >
        <template #default="{ node: child }">
          <slot :node="child" />
        </template>
      </PermissionTree>
    </li>
  </ul>
</template>

<script setup lang="ts">
// Imports
import type { PermissionNode } from '~/utils/PermissionTreeUtils'

// Constants
defineProps<{
  nodes: PermissionNode[]
}>()

defineSlots<{
  default: (props: { node: PermissionNode }) => unknown
}>()

const { t } = useI18n()

// Refs
/** Codes of the open permissions; everything else is closed. */
const expandedCodes = defineModel<string[]>('expandedCodes', { required: true })

// Functions
function toggle(node: PermissionNode) {
  expandedCodes.value = withPermissionCodes(expandedCodes.value, [node.permission.code], !isExpanded(node))
}

function isExpanded(node: PermissionNode): boolean {
  return expandedCodes.value.includes(node.permission.code)
}
</script>
