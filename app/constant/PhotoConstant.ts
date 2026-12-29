/** Kinds of image the browser can crop and the server can show. */
export const PHOTO_ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

export const PHOTO_MAX_MB = 20

/** Width and height of the saved photo in pixels: sharp in every avatar, small to load in a list. */
export const PHOTO_SIZE_PX = 512

export const PHOTO_FILE_TYPE = 'image/webp'
export const PHOTO_QUALITY = 0.9

export const PHOTO_MIN_ZOOM = 1
export const PHOTO_MAX_ZOOM = 4
export const PHOTO_ZOOM_STEP = 0.1

/** How far one press of an arrow key moves the photo, in pixels on screen. */
export const PHOTO_KEY_STEP_PX = 10
