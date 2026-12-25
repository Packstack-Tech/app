import type { Area } from 'react-easy-crop'

/** Side of the square sent to the API, which stores avatars at this size. */
const OUTPUT_SIZE = 512

/** Decodes a picked file, or rejects if this browser can't show it (HEIC outside Safari). */
export const loadImage = async (src: string) => {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

/**
 * Renders the cropped square. `crop` is in pixels of the rotated image's
 * bounding box, as react-easy-crop reports it. Draws straight to the output
 * size, so a large photo never needs a large canvas.
 */
export const cropToSquare = async (
  src: string,
  crop: Area,
  rotation: number
): Promise<File> => {
  const image = await loadImage(src)
  const { naturalWidth: w, naturalHeight: h } = image
  const radians = (rotation * Math.PI) / 180
  const cos = Math.abs(Math.cos(radians))
  const sin = Math.abs(Math.sin(radians))

  const canvas = document.createElement('canvas')
  canvas.width = OUTPUT_SIZE
  canvas.height = OUTPUT_SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available')

  // JPEG has no transparency; without this, clear areas turn black.
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE)
  ctx.imageSmoothingQuality = 'high'

  ctx.scale(OUTPUT_SIZE / crop.width, OUTPUT_SIZE / crop.height)
  ctx.translate(-crop.x, -crop.y)
  ctx.translate((w * cos + h * sin) / 2, (w * sin + h * cos) / 2)
  ctx.rotate(radians)
  ctx.drawImage(image, -w / 2, -h / 2)

  const blob = await new Promise<Blob | null>(resolve =>
    canvas.toBlob(resolve, 'image/jpeg', 0.92)
  )
  if (!blob) throw new Error('Unable to export image')
  return new File([blob], 'avatar.jpg', { type: 'image/jpeg' })
}
