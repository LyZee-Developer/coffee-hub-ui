<!--
  Shop picker panel content for /select-shop: greeting, list of shops, signed-in footer.
  Presentational: props in, events out. No API calls, no store. Used inside the `auth` layout panel.
  Spec: docs/features/01-authentication/ui-spec.md section B3.
  Auto-imported as <AuthShopPicker>.
-->
<template>
  <div>
    <!-- Loading: skeletons in the real shape (B3.4) -->
    <template v-if="status === 'loading'">
      <div>
        <USkeleton class="h-7 w-50 max-w-full" />
        <USkeleton class="mt-2 h-4 w-60 max-w-full" />
      </div>
      <div
        aria-busy="true"
        class="mt-6 flex flex-col gap-2"
      >
        <USkeleton
          v-for="n in 3"
          :key="n"
          class="h-14 w-full"
        />
      </div>
      <p class="sr-only">
        Loading your shops
      </p>
    </template>

    <!-- Empty: no shops assigned (B3.4) -->
    <template v-else-if="isEmpty">
      <UIcon
        name="i-lucide-store"
        class="size-5 text-muted"
      />
      <h1
        ref="heading"
        tabindex="-1"
        class="mt-3 text-2xl font-medium text-highlighted outline-none"
      >
        No shops yet
      </h1>
      <p class="mt-1 text-sm text-muted">
        You aren't assigned to any shop. Ask your shop owner to add you to one.
      </p>
      <p
        v-if="email"
        class="mt-6 truncate text-caption text-muted"
      >
        Signed in as {{ email }}
      </p>
      <UButton
        type="button"
        color="neutral"
        variant="soft"
        size="lg"
        block
        :label="signingOut ? 'Signing out' : 'Sign out'"
        :loading="signingOut"
        :aria-busy="signingOut || undefined"
        :class="email ? 'mt-3' : 'mt-6'"
        @click="onSignOut"
      />
    </template>

    <!-- Ready, selecting, select error, load error -->
    <template v-else>
      <div>
        <h1
          ref="heading"
          tabindex="-1"
          class="truncate text-2xl font-medium text-highlighted outline-none"
        >
          {{ fullName ? `Hello, ${fullName}` : 'Choose a shop' }}
        </h1>
        <p
          :id="instructionId"
          class="mt-1 text-sm text-muted"
        >
          Choose the shop you're working at.
        </p>
      </div>

      <!-- Persistent live region so an error inserted later is announced -->
      <div aria-live="polite">
        <UAlert
          v-if="errorMessage"
          role="alert"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="errorMessage"
          class="mt-6 motion-safe:animate-fade-in"
        />
      </div>

      <UButton
        v-if="status === 'error'"
        type="button"
        color="neutral"
        variant="soft"
        size="lg"
        icon="i-lucide-rotate-cw"
        label="Try again"
        class="mt-3"
        @click="emit('retry')"
      />

      <ul
        v-else
        role="list"
        :aria-labelledby="instructionId"
        :class="[
          'mt-6 flex flex-col gap-2',
          isLong && 'sm:-mx-1 sm:-mb-1 sm:mt-5 sm:max-h-104 sm:overflow-y-auto sm:overscroll-contain sm:p-1'
        ]"
      >
        <li
          v-for="shop in sortedShops"
          :key="shop.id"
        >
          <button
            type="button"
            :title="shop.name"
            :aria-label="shop.id === currentShopId ? `${shop.name}, current shop` : undefined"
            :aria-current="shop.id === currentShopId || undefined"
            :aria-busy="shop.id === activeShopId || undefined"
            :aria-disabled="isSelecting || signingOut || undefined"
            :class="[
              'flex h-14 w-full items-center gap-3 rounded-md border bg-elevated px-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none',
              shop.id === currentShopId ? 'border-accented' : 'border-transparent',
              isLocked ? 'cursor-not-allowed' : 'hover:bg-accented active:bg-accented',
              isLocked && shop.id !== activeShopId && 'opacity-50'
            ]"
            @click="onSelect(shop)"
          >
            <span
              aria-hidden="true"
              class="flex size-8 shrink-0 items-center justify-center rounded-md bg-default text-caption font-medium text-default ring-1 ring-default"
            >
              {{ initials(shop.name) }}
            </span>
            <span class="min-w-0 flex-1 truncate text-sm font-medium text-highlighted">
              {{ shop.name }}
            </span>
            <UBadge
              v-if="shop.id === currentShopId"
              color="neutral"
              variant="soft"
              label="Current"
              class="bg-default"
            />
            <UIcon
              :name="rowIcon(shop)"
              aria-hidden="true"
              :class="[
                'size-4 shrink-0',
                shop.id === activeShopId ? 'text-muted motion-safe:animate-spin' : shop.id === currentShopId ? 'text-highlighted' : 'text-muted'
              ]"
            />
          </button>
        </li>
      </ul>

      <div class="mt-6">
        <p
          v-if="email"
          class="truncate text-caption text-muted"
        >
          Signed in as {{ email }}
        </p>
        <UButton
          type="button"
          color="neutral"
          variant="link"
          size="sm"
          :label="signingOut ? 'Signing out' : 'Sign out'"
          :loading="signingOut"
          :disabled="isSelecting"
          :aria-busy="signingOut || undefined"
          class="-ms-0.5 mt-1 px-0.5 text-caption font-medium text-link hover:text-link hover:underline active:text-link"
          @click="onSignOut"
        />
      </div>
    </template>

    <p
      class="sr-only"
      aria-live="polite"
    >
      {{ liveStatus }}
    </p>
  </div>
</template>

<script lang="ts">
import type { ShopSummary } from '~/types/auth'

export type ShopPickerStatus = 'loading' | 'ready' | 'selecting' | 'error'

/** Why the last selection failed (B3.4): network/5xx, or 403 SHOP_NOT_ALLOWED. */
export type ShopPickerError = 'select-failed' | 'shop-not-allowed'
</script>

<script setup lang="ts">
// Constants
const props = withDefaults(defineProps<{
  fullName?: string
  email?: string
  shops?: ShopSummary[]
  currentShopId?: number | null
  /** 'error' = the list could not be loaded. A failed selection is `status: 'ready'` plus `error`. */
  status?: ShopPickerStatus
  selectingShopId?: number | null
  error?: ShopPickerError | null
  signingOut?: boolean
}>(), {
  fullName: '',
  email: '',
  shops: () => [],
  currentShopId: null,
  status: 'ready',
  selectingShopId: null,
  error: null,
  signingOut: false
})

const emit = defineEmits<{
  'select': [shopId: number]
  'retry': []
  'sign-out': []
}>()

const ERROR_MESSAGES: Record<ShopPickerError, string> = {
  'select-failed': 'We couldn\'t open that shop. Try again.',
  'shop-not-allowed': 'You don\'t have access to that shop. Choose another one, or ask your shop owner.'
}

const LOAD_ERROR_MESSAGE = 'We couldn\'t load your shops. Check your connection and try again.'

// Above this many rows the list scrolls inside the panel from sm up (B3.6)
const SCROLL_AFTER = 8

const instructionId = useId()
const heading = useTemplateRef('heading')

// Computed
const isSelecting = computed(() => props.status === 'selecting')
const isLocked = computed(() => isSelecting.value || props.signingOut)
const activeShopId = computed(() => (isSelecting.value ? props.selectingShopId : null))
const isEmpty = computed(() => props.status === 'ready' && props.shops.length === 0)
const isLong = computed(() => props.shops.length > SCROLL_AFTER)

// The API sends shops sorted by name; sort again as a safeguard (B12.1). The current shop is not moved.
const sortedShops = computed(() => [...props.shops].sort((a, b) => a.name.localeCompare(b.name)))

const errorMessage = computed(() => {
  if (props.status === 'error') return LOAD_ERROR_MESSAGE
  if (props.status === 'ready' && props.error) return ERROR_MESSAGES[props.error]
  return ''
})

const liveStatus = computed(() => {
  if (props.signingOut) return 'Signing out'
  if (!isSelecting.value) return ''
  const shop = props.shops.find(item => item.id === props.selectingShopId)
  return shop ? `Opening ${shop.name}` : ''
})

// Watchers
// Focus the heading when it first appears (route entry, or after loading), so a screen reader
// reads the greeting and the instruction before the list (B3.7). Not the first row: an accidental
// Enter would select a shop.
watch(heading, (element, previous) => {
  if (element && !previous) element.focus({ preventScroll: true })
}, { flush: 'post' })

// Functions
function onSelect(shop: ShopSummary) {
  // aria-disabled (not native disabled) keeps focus on the pressed row, so ignore presses here.
  if (isLocked.value) return
  emit('select', shop.id)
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

function rowIcon(shop: ShopSummary): string {
  if (shop.id === activeShopId.value) return 'i-lucide-loader-circle'
  return shop.id === props.currentShopId ? 'i-lucide-check' : 'i-lucide-chevron-right'
}
</script>
