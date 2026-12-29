import { describe, expect, it } from 'vitest'
import { centeredCrop, cropSide, dragCrop, keepCropInside } from '~/utils/PhotoCropUtils'

// drawCrop and toCirclePhoto need a real browser (canvas); they aren't covered here.

const wideImage = { width: 400, height: 200 }

describe('cropSide', () => {
  it('is the short side of the image, and smaller when zoomed in', () => {
    expect(cropSide(wideImage, 1)).toBe(200)
    expect(cropSide(wideImage, 2)).toBe(100)
  })
})

describe('keepCropInside', () => {
  it('leaves a crop inside the image alone', () => {
    const crop = centeredCrop(wideImage)
    expect(keepCropInside(wideImage, crop)).toEqual(crop)
  })

  it('moves a crop back when it sticks out on either side', () => {
    expect(keepCropInside(wideImage, { centerX: 0, centerY: 0, zoom: 1 })).toEqual({ centerX: 100, centerY: 100, zoom: 1 })
    expect(keepCropInside(wideImage, { centerX: 999, centerY: 999, zoom: 2 })).toEqual({ centerX: 350, centerY: 150, zoom: 2 })
  })
})

describe('dragCrop', () => {
  it('moves the centre against the drag, measured in image pixels', () => {
    // The preview is 100 wide and shows 200 image pixels, so 10 on screen is 20 in the image.
    expect(dragCrop(wideImage, centeredCrop(wideImage), 10, 0, 100).centerX).toBe(180)
  })

  it('stops at the edge of the image', () => {
    expect(dragCrop(wideImage, centeredCrop(wideImage), 5000, 5000, 100)).toEqual({ centerX: 100, centerY: 100, zoom: 1 })
  })
})
