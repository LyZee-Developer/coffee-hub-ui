// Coffee Hub theme: maps the design-system scales (app/assets/css/main.css) to Nuxt UI
// semantic colours and sets the component defaults the login screen needs.
// Source: docs/design/design-system.md sections 2.4, 8.1, 8.2, 8.12.
export default defineAppConfig({
  ui: {
    colors: {
      primary: 'brand',
      secondary: 'ash', // unused: secondary actions are color="neutral" variant="soft"
      neutral: 'ash',
      success: 'moss',
      info: 'steel',
      warning: 'ochre',
      error: 'brick'
    },

    // Teach tailwind-merge our custom tokens, so `text-caption` is merged as a font size
    // (not a text colour) and the shadow tokens replace each other correctly.
    tv: {
      twMergeConfig: {
        extend: {
          theme: {
            text: ['caption'],
            shadow: ['raised', 'hover', 'floating', 'primary']
          }
        }
      }
    },

    button: {
      slots: {
        base: 'disabled:opacity-50 aria-disabled:opacity-50 motion-reduce:transition-none'
      },
      variants: {
        size: {
          // 32px (md) and 36px (lg) tall with the 14px label
          md: { base: 'text-sm/5' },
          lg: { base: 'text-sm/5' }
        }
      },
      compoundVariants: [
        {
          // Solid primary: exact #1E90FF fill (A1), darker steps on hover and press, inset highlight
          color: 'primary',
          variant: 'solid',
          class: 'shadow-primary hover:bg-primary-600 active:bg-primary-700 disabled:shadow-none aria-disabled:shadow-none dark:hover:bg-primary-300 dark:active:bg-primary-200 dark:disabled:bg-primary dark:aria-disabled:bg-primary'
        },
        {
          // One visible focus ring for every button: 2px brand, 2px offset (design system 11)
          color: ['primary', 'secondary', 'success', 'info', 'warning', 'error', 'neutral'],
          variant: ['solid', 'outline', 'soft', 'subtle', 'ghost', 'link'],
          class: 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
        },
        {
          loading: true,
          leading: true,
          class: { leadingIcon: 'motion-reduce:animate-none' }
        }
      ]
    },

    input: {
      slots: {
        base: 'disabled:opacity-50 motion-reduce:transition-none'
      },
      variants: {
        variant: {
          // "On a white surface" recipe (design system 8.2): filled, no outline
          soft: 'text-default bg-elevated hover:bg-elevated focus:bg-default disabled:bg-elevated'
        }
      },
      compoundVariants: [
        {
          color: 'primary',
          variant: 'soft',
          class: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary'
        },
        {
          color: 'error',
          variant: 'soft',
          class: 'focus-visible:outline-none'
        },
        {
          color: 'error',
          highlight: true,
          class: 'ring-2'
        }
      ]
    },

    formField: {
      slots: {
        label: 'text-caption font-medium text-default',
        // empty:hidden: when a form uses the #error slot (icon + message), the slot wrapper
        // is rendered even without an error; hide it so it adds no space.
        error: 'mt-1 text-caption text-error empty:hidden'
      },
      variants: {
        orientation: {
          vertical: { container: 'mt-2' }
        }
      }
    },

    alert: {
      slots: {
        root: 'rounded-xl p-3',
        title: 'text-sm font-medium',
        icon: 'mt-0.5 size-4'
      },
      compoundVariants: [
        {
          color: 'error',
          variant: 'subtle',
          class: { root: 'bg-error-50 text-error-700 ring-error-200 dark:bg-error-950 dark:text-error-300 dark:ring-error-900' }
        },
        {
          // Info notices (steel, not the brand blue): "session ended", "Google sign-in is coming soon"
          color: 'info',
          variant: 'subtle',
          class: { root: 'bg-info-50 text-info-700 ring-info-200 dark:bg-info-950 dark:text-info-300 dark:ring-info-900' }
        }
      ]
    },

    // Chips (design system 8.4): 13/500, 6px radius
    badge: {
      variants: {
        size: {
          md: { base: 'text-caption rounded-sm' }
        }
      }
    },

    // Skeletons (design system 8.12): bg-accented so they read on a white panel; no pulse under reduced motion
    skeleton: {
      base: 'bg-accented motion-reduce:animate-none'
    },

    separator: {
      slots: {
        container: 'font-normal text-muted',
        label: 'text-caption'
      }
    }
  }
})
