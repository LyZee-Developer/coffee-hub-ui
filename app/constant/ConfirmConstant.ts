/**
 * Fixed data for the shared confirm dialog (components/common/ConfirmModal.vue): how each status looks.
 * Every class is written out in full so Tailwind finds it (it can't see classes built from pieces at runtime).
 */

/** The five looks of a confirm dialog (owner's choice 2026-12-21). */
export type ConfirmStatus = 'success' | 'error' | 'warning' | 'info' | 'neutral'

/** Nuxt UI color names the confirm button can take (app.config.ts maps them to the theme). */
type ConfirmButtonColor = 'success' | 'error' | 'warning' | 'info' | 'neutral'

export interface ConfirmStatusLook {
  /** Lucide glyph drawn inside the colored shape. */
  icon: string
  /** Color of the confirm button. */
  buttonColor: ConfirmButtonColor
  /** Big soft ring behind the shape. */
  outerRingClass: string
  /** Smaller, stronger ring behind the shape. */
  innerRingClass: string
  /** The solid shape holding the glyph. Error is a diamond, the rest are circles. */
  shapeClass: string
  /** Turns the glyph back upright when the shape is turned (the error diamond). */
  glyphClass: string
}

export const CONFIRM_STATUS_LOOKS: Record<ConfirmStatus, ConfirmStatusLook> = {
  success: {
    icon: 'i-lucide-check',
    buttonColor: 'success',
    outerRingClass: 'bg-success/10',
    innerRingClass: 'bg-success/20',
    shapeClass: 'rounded-full bg-success text-inverted',
    glyphClass: ''
  },
  error: {
    icon: 'i-lucide-exclamation-mark',
    buttonColor: 'error',
    outerRingClass: 'bg-error/10',
    innerRingClass: 'bg-error/20',
    shapeClass: 'rotate-45 rounded-lg bg-error text-inverted',
    glyphClass: '-rotate-45'
  },
  warning: {
    icon: 'i-lucide-exclamation-mark',
    buttonColor: 'warning',
    outerRingClass: 'bg-warning/10',
    innerRingClass: 'bg-warning/20',
    shapeClass: 'rounded-full bg-warning text-inverted',
    glyphClass: ''
  },
  info: {
    icon: 'i-lucide-question-mark',
    buttonColor: 'info',
    outerRingClass: 'bg-info/10',
    innerRingClass: 'bg-info/20',
    shapeClass: 'rounded-full bg-info text-inverted',
    glyphClass: ''
  },
  neutral: {
    icon: 'i-lucide-question-mark',
    buttonColor: 'neutral',
    outerRingClass: 'bg-inverted/5',
    innerRingClass: 'bg-inverted/10',
    shapeClass: 'rounded-full bg-inverted text-inverted',
    glyphClass: ''
  }
}
