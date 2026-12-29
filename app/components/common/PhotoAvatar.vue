<!--
  A person's round photo. With a photo it is a button: a click shows it large in a pop-up.
  Without one it shows their first letters, and there is nothing to click.
  Other attributes (size, class, icon) go to the UAvatar.
-->
<template>
  <UAvatar
    v-if="!src"
    v-bind="$attrs"
    :alt="name"
  />
  <template v-else>
    <button
      type="button"
      class="shrink-0 cursor-zoom-in rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      :aria-label="t('photo.previewAria', { name: title })"
      @click="previewOpen = true"
    >
      <UAvatar
        v-bind="$attrs"
        :src="src"
        :alt="name"
      />
    </button>

    <UModal
      v-model:open="previewOpen"
      :title="title"
      :description="t('photo.label')"
    >
      <template #body>
        <img
          :src="src"
          :alt="title"
          class="mx-auto max-h-[70dvh] max-w-full rounded-lg object-contain"
        >
      </template>
    </UModal>
  </template>
</template>

<script setup lang="ts">
// Constants
defineOptions({ inheritAttrs: false })

const props = defineProps<{
  /** Address of the photo; leave it out when the person has none. */
  src?: string
  /** Whose photo it is. Can be empty in the form of a new employee. */
  name: string
}>()

const { t } = useI18n()

// Refs
const previewOpen = ref(false)

// Computed
const title = computed(() => props.name || t('photo.label'))
</script>
