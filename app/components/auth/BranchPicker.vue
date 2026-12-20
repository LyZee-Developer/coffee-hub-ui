<template>
  <div>
    <!-- Loading: skeletons in the real shape (B3.4) -->
    <template v-if="status === 'loading'">
      <div>
        <USkeleton class="h-7 w-50 max-w-full" />
        <USkeleton class="mt-2 h-4 w-60 max-w-full" />
      </div>
      <div aria-busy="true" class="mt-6 flex flex-col gap-2">
        <USkeleton v-for="n in 3" :key="n" class="h-14 w-full" />
      </div>
      <p class="sr-only">
        {{ t('branchPicker.loading') }}
      </p>
    </template>

    <!-- Empty: no branches assigned (B3.4) -->
    <template v-else-if="isEmpty">
      <UIcon name="i-lucide-store" class="size-5 text-muted" />
      <h1 ref="heading" tabindex="-1" class="mt-3 text-2xl font-medium text-highlighted outline-none">
        {{ t('branchPicker.emptyTitle') }}
      </h1>
      <p class="mt-1 text-sm text-muted">
        {{ t('branchPicker.emptyText') }}
      </p>
      <p v-if="username" class="mt-6 truncate text-caption text-muted">
        {{ t('common.signedInAs', { username }) }}
      </p>
      <UButton type="button" color="neutral" variant="soft" size="lg" block
        :label="signingOut ? t('common.signingOut') : t('common.signOut')" :loading="signingOut"
        :aria-busy="signingOut || undefined" :class="username ? 'mt-3' : 'mt-6'" @click="onSignOut" />
    </template>

    <!-- Ready, selecting, select error, load error -->
    <template v-else>
      <div>
        <h1 ref="heading" tabindex="-1" class="truncate text-2xl font-medium text-highlighted outline-none">
          {{ fullName ? t('branchPicker.hello', { name: fullName }) : t('branchPicker.title') }}
        </h1>
        <p :id="instructionId" class="mt-1 text-sm text-muted">
          {{ t('branchPicker.instruction') }}
        </p>
      </div>

      <!-- Persistent live region so an error inserted later is announced -->
      <div aria-live="polite">
        <UAlert v-if="errorMessage" role="alert" color="error" variant="subtle" icon="i-lucide-circle-alert"
          :title="errorMessage" class="mt-6 motion-safe:animate-fade-in" />
      </div>

      <UButton v-if="status === 'error'" type="button" color="neutral" variant="soft" size="lg"
        icon="i-lucide-rotate-cw" :label="t('common.tryAgain')" class="mt-3" @click="emit('retry')" />

      <ul v-else role="list" :aria-labelledby="instructionId" :class="[
        'mt-6 flex flex-col gap-2',
        isLong && 'sm:-mx-1 sm:-mb-1 sm:mt-5 sm:max-h-104 sm:overflow-y-auto sm:overscroll-contain sm:p-1'
      ]">
        <li v-for="branch in sortedBranches" :key="branch.id">
          <button type="button" :title="branchLabel(branch)"
            :aria-label="branch.id === currentBranchId ? t('branchPicker.currentBranchAria', { name: branchLabel(branch) }) : undefined"
            :aria-current="branch.id === currentBranchId || undefined"
            :aria-busy="branch.id === activeBranchId || undefined"
            :aria-disabled="isSelecting || signingOut || undefined" :class="[
              'flex h-14 w-full items-center gap-3 rounded-md border bg-elevated px-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none',
              branch.id === currentBranchId ? 'border-accented' : 'border-transparent',
              isLocked ? 'cursor-not-allowed' : 'hover:bg-accented active:bg-accented',
              isLocked && branch.id !== activeBranchId && 'opacity-50'
            ]" @click="onSelect(branch)">
            <span aria-hidden="true"
              class="flex size-8 shrink-0 items-center justify-center rounded-md bg-default text-caption font-medium text-default ring-1 ring-default">
              {{ initials(branchLabel(branch)) }}
            </span>
            <span class="min-w-0 flex-1 truncate text-sm font-medium text-highlighted">
              {{ branchLabel(branch) }}
            </span>
            <UBadge v-if="branch.id === currentBranchId" color="neutral" variant="soft"
              :label="t('branchPicker.current')" class="bg-default" />
            <UIcon :name="rowIcon(branch)" aria-hidden="true" :class="[
              'size-4 shrink-0',
              branch.id === activeBranchId ? 'text-muted motion-safe:animate-spin' : branch.id === currentBranchId ? 'text-highlighted' : 'text-muted'
            ]" />
          </button>
        </li>
      </ul>

      <div class="mt-6">
        <p v-if="username" class="truncate text-caption text-muted">
          {{ t('common.signedInAs', { username }) }}
        </p>
        <UButton type="button" color="neutral" variant="link" size="sm"
          :label="signingOut ? t('common.signingOut') : t('common.signOut')" :loading="signingOut"
          :disabled="isSelecting" :aria-busy="signingOut || undefined"
          class="-ms-0.5 mt-1 px-0.5 text-caption font-medium text-link hover:text-link hover:underline active:text-link"
          @click="onSignOut" />
      </div>
    </template>

    <p class="sr-only" aria-live="polite">
      {{ liveStatus }}
    </p>
  </div>
</template>

<script lang="ts">
import type { BranchSummary } from '~/types/branch'

export type BranchPickerStatus = 'loading' | 'ready' | 'selecting' | 'error'

/** Why the last selection failed (B3.4): network/5xx, or 403 BRANCH_NOT_ALLOWED. */
export type BranchPickerError = 'select-failed' | 'branch-not-allowed'
</script>

<script setup lang="ts">
// Constants
const props = withDefaults(defineProps<{
  fullName?: string
  username?: string
  branches?: BranchSummary[]
  currentBranchId?: number | null
  /** 'error' = the list could not be loaded. A failed selection is `status: 'ready'` plus `error`. */
  status?: BranchPickerStatus
  selectingBranchId?: number | null
  error?: BranchPickerError | null
  signingOut?: boolean
}>(), {
  fullName: '',
  username: '',
  branches: () => [],
  currentBranchId: null,
  status: 'ready',
  selectingBranchId: null,
  error: null,
  signingOut: false
})

const emit = defineEmits<{
  'select': [branchId: number]
  'retry': []
  'sign-out': []
}>()

const { t, locale } = useI18n()

/** Translation keys (texts in i18n/locales/<code>/auth.json). */
const ERROR_MESSAGES: Record<BranchPickerError, string> = {
  'select-failed': 'branchPicker.errors.selectFailed',
  'branch-not-allowed': 'branchPicker.errors.branchNotAllowed'
}

const LOAD_ERROR_MESSAGE = 'branchPicker.errors.loadFailed'

// Above this many rows the list scrolls inside the panel from sm up (B3.6)
const SCROLL_AFTER = 8

const instructionId = useId()
const heading = useTemplateRef('heading')

// Computed
const isSelecting = computed(() => props.status === 'selecting')
const isLocked = computed(() => isSelecting.value || props.signingOut)
const activeBranchId = computed(() => (isSelecting.value ? props.selectingBranchId : null))
const isEmpty = computed(() => props.status === 'ready' && props.branches.length === 0)
const isLong = computed(() => props.branches.length > SCROLL_AFTER)

// The API sends branches sorted by code; the list is sorted by the shown name (B12.1). The current branch is not moved.
const sortedBranches = computed(() => [...props.branches].sort((a, b) => branchLabel(a).localeCompare(branchLabel(b))))

const errorMessage = computed(() => {
  if (props.status === 'error') return t(LOAD_ERROR_MESSAGE)
  if (props.status === 'ready' && props.error) return t(ERROR_MESSAGES[props.error])
  return ''
})

const liveStatus = computed(() => {
  if (props.signingOut) return t('common.signingOut')
  if (!isSelecting.value) return ''
  const branch = props.branches.find(item => item.id === props.selectingBranchId)
  return branch ? t('branchPicker.opening', { name: branchLabel(branch) }) : ''
})

// Watchers
// Focus the heading when it first appears (route entry, or after loading), so a screen reader
// reads the greeting and the instruction before the list (B3.7). Not the first row: an accidental
// Enter would select a branch.
watch(heading, (element, previous) => {
  if (element && !previous) element.focus({ preventScroll: true })
}, { flush: 'post' })

// Functions
/** Khmer or English branch name for the current language. */
function branchLabel(branch: BranchSummary): string {
  return pickLocalizedName(branch.name, branch.nameEn, locale.value)
}

function onSelect(branch: BranchSummary) {
  // aria-disabled (not native disabled) keeps focus on the pressed row, so ignore presses here.
  if (isLocked.value) return
  emit('select', branch.id)
}

function onSignOut() {
  if (props.signingOut) return
  emit('sign-out')
}

/** "Toul Kork" -> "TK", "Riverside" -> "RI". Decorative only (aria-hidden). */
function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const letters = words.length > 1
    ? (words[0]?.charAt(0) ?? '') + (words[1]?.charAt(0) ?? '')
    : (words[0] ?? '').slice(0, 2)
  return letters.toUpperCase()
}

function rowIcon(branch: BranchSummary): string {
  if (branch.id === activeBranchId.value) return 'i-lucide-loader-circle'
  return branch.id === props.currentBranchId ? 'i-lucide-check' : 'i-lucide-chevron-right'
}
</script>
