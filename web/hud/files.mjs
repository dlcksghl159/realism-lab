// Decode only local raster files. Freeze one frame so measurement and export
// see the same pixels even when the source image contains animation.
const limit = 16 * 1000 * 1000
export async function decode(source) {
  let value = source
  const isFile = source instanceof File
  if (isFile) {
    if (source.size > limit) throw Error('tooBig')
    const bytes = new Uint8Array(await source.slice(0, 12).arrayBuffer())
    const magic = String.fromCharCode(...bytes)
    if (
      !(
        (bytes[0] === 137 && magic.slice(1, 4) === 'PNG') ||
        (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) ||
        (magic.startsWith('RIFF') && magic.slice(8) === 'WEBP')
      )
    )
      throw Error('formatError')
    value = URL.createObjectURL(source)
  }
  try {
    const el = new Image()
    el.src = value
    await el.decode()
    const w = el.naturalWidth,
      h = el.naturalHeight
    if (Math.min(w, h) < 16 || Math.max(w, h) > 4096) throw Error('tooBig')
    // An animated HTML image paints its default frame into a 2D canvas.
    const frozen = document.createElement('canvas')
    frozen.width = w
    frozen.height = h
    frozen.getContext('2d').drawImage(el, 0, 0, w, h)
    return frozen
  } finally {
    if (isFile) URL.revokeObjectURL(value)
  }
}
export async function localFrames(list) {
  if (list.length < 1 || list.length > 8) throw Error('files')
  const images = []
  let size = 0
  for (const file of list) {
    const next = await decode(file)
    size += next.width * next.height
    if (images.length && (images[0].width !== next.width || images[0].height !== next.height))
      throw Error('mismatch')
    if (size > 24000000) throw Error('tooBig')
    images.push(next)
  }
  return images
}
export function save(blob, filename) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
