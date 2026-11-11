export const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2'

export const BUTTON_SECONDARY =
  `px-space-md py-space-sm rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-body-md text-body-md transition-colors ${FOCUS_RING}`

export const BUTTON_PRIMARY =
  `px-space-xl py-space-sm rounded-lg bg-primary hover:bg-primary-container text-on-primary font-body-md text-body-md font-semibold transition-colors shadow-md ${FOCUS_RING}`

export const BUTTON_TEXT =
  `inline-flex items-center gap-space-2xs rounded-lg text-secondary hover:text-on-secondary-fixed-variant font-label-md text-label-md font-semibold transition-colors ${FOCUS_RING}`

export const BUTTON_ICON =
  `inline-flex items-center justify-center p-space-xs rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant transition-colors ${FOCUS_RING}`
