/**
 * Maths and drawing for cropping a photo (components/common/PhotoCropModal.vue).
 * The crop is a square cut out of the image; the circle is drawn inside it. All crop numbers are pixels of the
 * original image, so the same crop gives the same picture in the small preview and in the saved file.
 */

export interface ImageSize {
  width: number
  height: number
}

/** Which part of the image is kept: the square around this centre. Zoom 1 = the biggest square that fits. */
export interface PhotoCrop {
  centerX: number
  centerY: number
  zoom: number
}

/**
 * The crop to start with: the middle of the image, as big as possible.
 * @example centeredCrop({ width: 400, height: 200 }) // { centerX: 200, centerY: 100, zoom: 1 }
 */
export function centeredCrop(image: ImageSize): PhotoCrop {
  return { centerX: image.width / 2, centerY: image.height / 2, zoom: 1 }
}

/**
 * Side of the kept square, in image pixels. Zooming in keeps a smaller square.
 * @example cropSide({ width: 400, height: 200 }, 2) // 100
 */
export function cropSide(image: ImageSize, zoom: number): number {
  return Math.min(image.width, image.height) / zoom
}

/**
 * The same crop, moved back inside the image when it sticks out, so the photo never has an empty edge.
 * @example keepCropInside({ width: 400, height: 200 }, { centerX: 0, centerY: 100, zoom: 1 }).centerX // 100
 */
export function keepCropInside(image: ImageSize, crop: PhotoCrop): PhotoCrop {
  const halfSide = cropSide(image, crop.zoom) / 2
  return {
    centerX: Math.min(Math.max(crop.centerX, halfSide), image.width - halfSide),
    centerY: Math.min(Math.max(crop.centerY, halfSide), image.height - halfSide),
    zoom: crop.zoom
  }
}

/**
 * The crop after the photo was dragged on screen. `previewSize` is the width of the preview on screen.
 * Dragging the photo to the right shows more of its left side, so the centre moves the other way.
 * @example dragCrop({ width: 400, height: 200 }, { centerX: 200, centerY: 100, zoom: 1 }, 10, 0, 100).centerX // 180
 */
export function dragCrop(image: ImageSize, crop: PhotoCrop, dragX: number, dragY: number, previewSize: number): PhotoCrop {
  const imagePixelsPerScreenPixel = cropSide(image, crop.zoom) / previewSize
  return keepCropInside(image, {
    centerX: crop.centerX - dragX * imagePixelsPerScreenPixel,
    centerY: crop.centerY - dragY * imagePixelsPerScreenPixel,
    zoom: crop.zoom
  })
}

/** Draws the kept square over the whole canvas. Browser only. */
export function drawCrop(canvas: HTMLCanvasElement, image: ImageBitmap, crop: PhotoCrop): void {
  const context = canvas.getContext('2d')
  if (!context) return
  const side = cropSide(image, crop.zoom)
  context.imageSmoothingQuality = 'high'
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.drawImage(
    image,
    crop.centerX - side / 2, crop.centerY - side / 2, side, side,
    0, 0, canvas.width, canvas.height
  )
}

/**
 * The cropped photo as a round image file; the corners outside the circle are transparent. Browser only.
 * Making a new picture also drops hidden data of the original, such as where a phone photo was taken.
 */
export async function toCirclePhoto(image: ImageBitmap, crop: PhotoCrop, size: number, type: string, quality: number): Promise<File> {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  // Everything drawn after clip() stays inside the circle.
  context?.arc(size / 2, size / 2, size / 2, 0, 2 * Math.PI)
  context?.clip()
  drawCrop(canvas, image, crop)

  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, quality))
  if (!blob) throw new Error('The photo could not be created.')
  // A browser that can't write this type gives PNG, so name the file after what it really is.
  const extension = blob.type.replace('image/', '')
  return new File([blob], `photo.${extension}`, { type: blob.type })
}
