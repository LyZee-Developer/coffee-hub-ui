
export type ConfirmStatus = 'success' | 'error' | 'warning' | 'info' | 'neutral'

type ConfirmButtonColor = 'success' | 'error' | 'warning' | 'info' | 'neutral'

export interface ConfirmStatusLook {
  icon: string
  buttonColor: ConfirmButtonColor
  outerRingClass: string
  innerRingClass: string
  shapeClass: string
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
